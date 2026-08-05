from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.db import create_db_and_tables, SessionDep
from app.models.quizModels import QuizPublic, QuizSubmission, QuestionResult, QuizResult
from app.models.guessGameModels import GuessGameInitial, GuessSubmission, GuessRespone
from app.models.dbModels import QuizResultDB, GuessResultDB
from app.data.quizData import questions, user_answers, correct_answers
from app.data.guessGameData import player, hints
from app.data.activePlayerList import activePlayers
from sqlmodel import select

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

app = FastAPI(title="NBA Games API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your Vite/React dev origin
    allow_methods=["*"],
    allow_headers=["*"],
)

# Quiz Game

@app.get("/api/quiz", response_model=QuizPublic)
def get_quiz():
    return QuizPublic(questions=questions, userAnswers=user_answers)

@app.post('/api/quiz/submit')
async def get_quiz_results(data: QuizSubmission, session: SessionDep):
    if not questions:
        return QuizResult(score=0, points=0)

    seconds = data.seconds

    correct_map = {ca.id: ca.correctAnswer for ca in correct_answers}
    user_answers = {ans.id: ans.selectedAnswer for ans in data.answers}

    score = 0
    questionResults: list[QuestionResult] = []

    for q in questions:
        selectedAnswer = user_answers.get(q.id)
        correctAnswer = correct_map.get(q.id)
        isCorrect = selectedAnswer == correctAnswer

        if isCorrect:
            score += 1

        questionResults.append(
            QuestionResult(
                id=q.id,
                description=q.description,
                selectedAnswer=selectedAnswer,
                correctAnswer=correctAnswer,
                isCorrect=isCorrect,
            )
        )
    
    total_q = len(questions)
    weight = 50
    accuracy_ratio = score / total_q

    percentage = round((score / total_q) * 100)

    # Base points awarded for accuracy
    base_points = weight * accuracy_ratio

    # Adjust for time
    if seconds < 150:
        time_bonus = weight + ((150 - seconds) / 150)
        points = round(base_points * time_bonus)
    else:
        points = round(base_points)

    # Commit data to the database
    result_row = QuizResultDB(user_id=None, score=score, total_questions=total_q, percentage=percentage, seconds=seconds, points=points)
    session.add(result_row)
    session.commit()

    return QuizResult(score=score, points=points, questions=questionResults)

# Guessing Game

@app.get("/api/guess", response_model=GuessGameInitial)
def get_guess_game():
    return GuessGameInitial(hint=hints[0], activePlayers=activePlayers)

@app.post('/api/guess/submit')
async def get_guess_game_results(data: GuessSubmission, session: SessionDep):
    seconds = data.seconds
    
    guesses = data.guesses
    guessCount = len(guesses)
    currentGuess = guesses[guessCount-1].guess

    isCorrect = currentGuess.lower() == player.lower()
    gameOver = isCorrect or guessCount >= len(hints)

    nextHint = hints[guessCount] if gameOver == False else None

    mysteryPlayer = player if gameOver else None

    weight = 50
    accuracy_ratio = (9 - guessCount) / len(hints)
    # Base points awarded for accuracy
    base_points = weight * accuracy_ratio

    # Adjust for time
    if seconds < 300 and gameOver == True:
        time_bonus = weight + ((300 - seconds) / 300)
        points = round(base_points * time_bonus)
    elif seconds > 300 and gameOver == True:
        points = round(base_points)
    else:
        points = None

    # Commit data to the database
    if gameOver:
            result = GuessResultDB(user_id=None, guess_count=guessCount, is_correct=isCorrect, mystery_player_name=player, seconds=seconds, points=points)
            session.add(result)
            session.commit()
    

    return GuessRespone(isCorrect=isCorrect, nextHint=nextHint, gameOver=gameOver, playerName=mysteryPlayer, points=points)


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

        