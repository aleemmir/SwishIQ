from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models.quizModels import Question, QuizSubmission, QuizResult
from app.models.guessGameModels import GuessGameInitial, GuessSubmission, GuessRespone
from app.data.quizData import questions, answers
from app.data.guessGameData import player, hints
from app.data.activePlayerList import activePlayers

app = FastAPI(title="NBA Games API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your Vite/React dev origin
    allow_methods=["*"],
    allow_headers=["*"],
)

# Quiz Game

@app.get("/api/quiz", response_model=list[Question])
def get_quiz():
    return questions

@app.post('/api/quiz/submit')
async def get_quiz_results(data: QuizSubmission):
    if not questions:
        return QuizResult(score=0, points=0)

    correct_map = {ca.id: ca.correctAnswer for ca in answers}

    user_answers = {ans.id: ans.selectedAnswer for ans in data.answers}
    
    score = 0
    for id, correctAnswer in correct_map.items():
        if user_answers.get(id) == correctAnswer:
            score += 1

    total_q = len(questions)
    weight = 50
    accuracy_ratio = score / total_q

    # Base points awarded for accuracy
    base_points = weight * accuracy_ratio

    # Adjust for time
    if data.seconds < 150:
        time_bonus = weight + ((150 - data.seconds) / 150)
        points = round(base_points * time_bonus)
    else:
        points = round(base_points)

    return QuizResult(score=score, points=points)

# Guessing Game

@app.get("/api/guess", response_model=GuessGameInitial)
def get_guess_game():
    return GuessGameInitial(hint=hints[0], activePlayers=activePlayers)

@app.post('/api/guess/submit')
async def get_guess_game_results(data: GuessSubmission):
    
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
    if data.seconds < 300 and gameOver == True:
        time_bonus = weight + ((300 - data.seconds) / 300)
        points = round(base_points * time_bonus)
    elif data.seconds > 300 and gameOver == True:
        points = round(base_points)
    else:
        points = None

    return GuessRespone(isCorrect=isCorrect, nextHint=nextHint, gameOver=gameOver, playerName=mysteryPlayer, points=points)
