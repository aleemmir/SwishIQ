from app.models import Quiz, Question, GuessGame, Player, Hint

test_quiz = Quiz(
    questions=[
        Question(
            id="1",
            description="Who won the 2026 NBA Championship?",
            answers=["Knicks", "Spurs", "Thunder", "Celtics"],
            correctAnswer="Knicks",
        ),
        Question(
            id="2",
            description="Who won the 2025-26 Regular Season MVP?",
            answers=["Wemby", "Jokic", "Luka", "Shai"],
            correctAnswer="Shai",
        ),
        Question(
            id="3",
            description="How many championships does Michael Jordan have?",
            answers=["7", "8", "6", "5"],
            correctAnswer="6",
        ),
    ]
)

guess_game = GuessGame(
    player=Player(name="og anunoby"),
    hints=[
        Hint(label="Player is a Champion"),
        Hint(label="Averages 5.2 RPG"),
        Hint(label="Averages 2.2 APG"),
        Hint(label="3PT% is 37.7%"),
        Hint(label="Averages 13.3 PPG"),
        Hint(label="Is 28 years old"),
        Hint(label="Currently plays for the Knicks"),
    ],
)

