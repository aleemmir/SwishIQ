from fastapi import FastAPI, Response, Request, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import Annotated
from contextlib import asynccontextmanager
from app.db import create_db_and_tables, SessionDep
from app.auth import registerUser, UserPublic, SignUp, Login, login_user, AuthTokens, refreshUser, logoutUser, User, get_current_user, get_current_user_optional
from app.models.quizModels import QuizPublic, QuizSubmission, QuestionResult, QuizResult, UserAnswer
from app.models.guessGameModels import GuessGameInitial, GuessSubmission, GuessRespone
from app.models.dbModels import QuizResultDB, QuizSessionDB, GuessResultDB, GuessSessionDB, User
from sqlmodel import select, delete
import uuid
from app.generation.generateQuizData import generate_questions
from app.generation.generateGuessData import get_player_list, get_mystery_player, GuessGamePayload

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

app = FastAPI(title="NBA Games API", lifespan=lifespan)

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# authentication

# Test accounts
# username: Optimus, password: Prime$*

@app.post("/api/signup", response_model=UserPublic)
async def signup(payload: SignUp, session: SessionDep):
    return registerUser(session, payload.username, payload.password)

@app.post("/api/login", response_model=AuthTokens)
async def login(payload: Login, session: SessionDep, response: Response):
    auth_tokens = login_user(session, payload.username, payload.password)

    access_token = auth_tokens.access_token 
    refresh_token = auth_tokens.refresh_token 
    token_type = auth_tokens.token_type

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        max_age=60*60*24*30,
        secure=True,
        samesite="strict"
    )

    return AuthTokens(access_token=access_token, refresh_token=refresh_token, token_type=token_type)

@app.post("/api/refresh", response_model=AuthTokens)
async def refresh(request: Request, session: SessionDep, response: Response):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token.")

    auth_tokens = refreshUser(session, refresh_token)
    
    access_token = auth_tokens.access_token 
    refresh_token = auth_tokens.refresh_token 
    token_type = auth_tokens.token_type

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        max_age=60*60*24*30,
        secure=True,
        samesite="strict"
    )

    return AuthTokens(access_token=access_token, refresh_token=refresh_token, token_type=token_type) 

@app.post("/api/logout")
async def logout(session: SessionDep, request: Request, response: Response):
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        logoutUser(session, refresh_token)

    response.delete_cookie("refresh_token")

    return {"Logged out."}

@app.get("/api/profile", response_model=UserPublic)
async def profile(current_user: Annotated[UserPublic, Depends(get_current_user)]):
    return current_user

# Quiz Game

@app.get("/api/quiz", response_model=QuizPublic)
def get_quiz(session: SessionDep):
    quiz = generate_questions()
    session_id = str(uuid.uuid4())

    for ca, q in zip(quiz.correct_answers, quiz.questions):
        session.add(QuizSessionDB(session_id=session_id, question_id=ca.id, description=q.description, correct_answer=ca.correctAnswer))
    session.commit()

    # Delete other quizzes here

    user_answers = [UserAnswer(id=q.id) for q in quiz.questions]

    return QuizPublic(questions=quiz.questions, userAnswers=user_answers, sessionId=session_id)

@app.post('/api/quiz/submit')
def get_quiz_results(data: QuizSubmission, session: SessionDep, current_user: Annotated[UserPublic | None, Depends(get_current_user_optional)]):
    rows = session.exec(
        select(QuizSessionDB).where(QuizSessionDB.session_id == data.sessionId)
    ).all()
    if not rows:
        raise HTTPException(status_code=404, detail='Quiz Session not found or expired.')

    seconds = data.seconds

    correct_map = {row.question_id: row.correct_answer for row in rows}
    description_map = {row.question_id: row.description for row in rows}
    user_answers = {ans.id: ans.selectedAnswer for ans in data.answers}

    score = 0
    questionResults: list[QuestionResult] = []

    for q_id, correctAnswer in correct_map.items():
        selectedAnswer = user_answers.get(q_id)
        isCorrect = selectedAnswer == correctAnswer

        if isCorrect:
            score += 1

        questionResults.append(
            QuestionResult(
                id=q_id,
                description=description_map[q_id],
                selectedAnswer=selectedAnswer,
                correctAnswer=correctAnswer,
                isCorrect=isCorrect,
            )
        )

    MAX_POINTS = 100
    ACCURACY_WEIGHT = 0.7
    TIME_WEIGHT = 0.3
    TIME_LIMIT = 150  # seconds — beyond this, no time bonus
    TIME_BUFFER = 15
    
    total_q = len(rows)
    accuracy_ratio = score / total_q

    effective_seconds = max(seconds, TIME_BUFFER) 
    time_ratio = max(0, min(1, (TIME_LIMIT - effective_seconds) / (TIME_LIMIT - TIME_BUFFER)))

    points = round(MAX_POINTS * (ACCURACY_WEIGHT * accuracy_ratio + TIME_WEIGHT * time_ratio))
    percentage = round(accuracy_ratio * 100)

    username = current_user.username if current_user else None

    # Commit data to the database
    result_row = QuizResultDB(username=username, score=score, total_questions=total_q, percentage=percentage, seconds=seconds, points=points)

    session.add(result_row)
    session.commit()

    session.exec(delete(QuizSessionDB))
    session.commit()

    return QuizResult(score=score, points=points, questions=questionResults)

# Guessing Game

@app.get("/api/guess", response_model=GuessGameInitial)
def get_guess_game(session: SessionDep):
    players = get_player_list()

    gameData = get_mystery_player()
    mystery_player = gameData.player_name
    hints = gameData.hints

    session.exec(delete(GuessSessionDB))
    session.commit()

    session.add(GuessSessionDB(
        player_name=mystery_player, 
        position=hints[0],
        height=hints[1],
        isActive=hints[2],
        all_star_selections=hints[3],
        colleges=hints[4],
        start_year=hints[5],
        teams=hints[6],
        ))
    session.commit()

    return GuessGameInitial(hint=hints[0], players=players)

@app.post('/api/guess/submit')
def get_guess_game_results(data: GuessSubmission, session: SessionDep, current_user: Annotated[UserPublic | None, Depends(get_current_user_optional)]):
    row = session.exec(select(GuessSessionDB)).first()
    if not row:
        raise HTTPException(status_code=404, detail='Guess Game Session not found or expired.')

    player = row.player_name

    hints = [
        row.position,
        row.height,
        row.isActive,
        row.all_star_selections,
        row.colleges,
        row.start_year,
        row.teams,
    ]
    
    seconds = data.seconds
    
    guesses = data.guesses
    guessCount = len(guesses)
    currentGuess = guesses[guessCount-1].guess

    isCorrect = currentGuess.lower() == player.lower()
    gameOver = isCorrect or guessCount >= len(hints)

    nextHint = hints[guessCount] if gameOver == False else None

    mysteryPlayer = player if gameOver else None

    MAX_POINTS = 100
    ACCURACY_WEIGHT = 0.7
    TIME_WEIGHT = 0.3
    TIME_LIMIT = 300  # seconds — beyond this, no time bonus
    TIME_BUFFER = 5

    if isCorrect:
        accuracy_ratio = (len(hints) - guessCount + 1) / len(hints)

        effective_seconds = max(seconds, TIME_BUFFER) 
        time_ratio = max(0, min(1, (TIME_LIMIT - effective_seconds) / (TIME_LIMIT - TIME_BUFFER)))

        points = round(MAX_POINTS * (ACCURACY_WEIGHT * accuracy_ratio + TIME_WEIGHT * time_ratio))
    elif gameOver:
        points = 0  # game ended in a loss
    else:
        points = None  # game still in progress

    username = current_user.username if current_user else None

    # Commit data to the database
    if gameOver:
        result = GuessResultDB(username=username, guess_count=guessCount, is_correct=isCorrect, mystery_player_name=player, seconds=seconds, points=points)
        session.add(result)
        session.commit()
    

    return GuessRespone(isCorrect=isCorrect, nextHint=nextHint, gameOver=gameOver, playerName=mysteryPlayer, points=points)

# User Stats
@app.get('/api/user/stats')
def get_profile_data(session: SessionDep, current_user: Annotated[UserPublic, Depends(get_current_user)]):
    quiz_data = session.exec(
        select(QuizResultDB).where(current_user.username == QuizResultDB.username).order_by(QuizResultDB.id.desc())
    ).all()

    guess_data = session.exec(
        select(GuessResultDB).where(current_user.username == GuessResultDB.username).order_by(GuessResultDB.id.desc())
    ).all()

    return {
        'quiz': quiz_data,
        'guess': guess_data,
    }

# Leaderboard
@app.get('/api/leaderboard')
def get_database_data(session: SessionDep):
    quiz_results = session.exec(
        select(QuizResultDB).order_by(QuizResultDB.points.desc()).limit(100)
    ).all()

    guess_results = session.exec(
        select(GuessResultDB).order_by(GuessResultDB.points.desc()).limit(100)
    ).all()

    return {
        'quiz': quiz_results,
        'guess': guess_results,
    }