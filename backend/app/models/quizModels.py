from pydantic import BaseModel

# Quiz Models

class Question(BaseModel):
    id: str
    description: str
    answers: list[str]
    selectedAnswer: str | None = None
    isCorrect: bool | None = None

class CorrectAnswers(BaseModel):
   id: str
   correctAnswer: str

class QuizAnswer(BaseModel):
   id: str
   selectedAnswer: str

class QuizSubmission(BaseModel):
   answers: list[QuizAnswer]
   seconds: int

class QuizResult(BaseModel):
   score: int
   points: int



