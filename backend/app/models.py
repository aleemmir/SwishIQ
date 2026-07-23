from pydantic import BaseModel

# Quiz Models

class Question(BaseModel):
    id: str
    description: str
    answers: list[str]
    correctAnswer: str
    selectedAnswer: str | None = None
    isCorrect: bool | None = None

class Quiz(BaseModel):
    questions: list[Question]

class UserAnswer(BaseModel):
   questionId: str
   selectedAnswer: str

class QuizSubmission(BaseModel):
   answers: list[UserAnswer]
   seconds: int

class QuizResult(BaseModel):
   score: int
   points: int

# Guess Game Models
class Player(BaseModel):
  name: str

class Hint(BaseModel):
  label: str

class GuessGame(BaseModel):
    player: Player
    hints: list[Hint]


