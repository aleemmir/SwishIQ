from app.models.quizModels import Question, UserAnswer, CorrectAnswer

questions = [
    Question(
        id="1",
        description="Who won the 2026 NBA Championship?",
        answers=["Knicks", "Spurs", "Thunder", "Celtics"],
    ),
    Question(
        id="2",
        description="Who won the 2025-26 Regular Season MVP?",
        answers=["Wemby", "Jokic", "Luka", "Shai"],
    ),
    Question(
        id="3",
        description="How many championships does Michael Jordan have?",
        answers=["7", "8", "6", "5"],
    ),
]

user_answers = [
    UserAnswer(
        id='1',
        selectedAnswer=None,
    ),
    UserAnswer(
        id='2',
        selectedAnswer=None,
    ),
    UserAnswer(
        id='3',
        selectedAnswer=None,
    ),
]

correct_answers = [
    CorrectAnswer(
        id= '1',
        correctAnswer="Knicks",
    ),
    CorrectAnswer(
        id= '2',
        correctAnswer="Shai",
    ),
    CorrectAnswer(
        id= '3',
        correctAnswer="6",
    ),
]


