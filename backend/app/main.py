from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import Quiz, GuessGame, UserAnswer, QuizSubmission, QuizResult
from app.data import test_quiz, guess_game

app = FastAPI(title="NBA Games API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your Vite/React dev origin
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/quiz", response_model=Quiz)
def get_quiz():
    return test_quiz


@app.get("/api/guess", response_model=GuessGame)
def get_guess_game():
    return guess_game

@app.post('/api/quiz/submit')
async def get_quiz_results(data: QuizSubmission):
    questions = test_quiz.questions
    if not questions:
        return QuizResult(score=0, points=0)

    user_answers = {}
    for ans in data.answers:
        user_answers[ans.questionId] = ans.selectedAnswer
    
    score = 0
    for q in questions:
        if user_answers.get(q.id) == q.correctAnswer:
            score += 1

    total_q = len(questions)
    weight = 50
    accuracy_ratio = score / total_q

    # Base points awarded for accuracy
    base_points = weight * accuracy_ratio

    # Adjust for time
    if data.seconds < 150:
        time_bonus = weight + ((150 - data.seconds) / 150) * 0.5
        points = round(base_points * time_bonus)
    else:
        points = round(base_points)

    return QuizResult(score=score, points=points)

