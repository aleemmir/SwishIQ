from pydantic import BaseModel

# Quiz Models

class Question(BaseModel):
    id: str
    description: str
    answers: list[str]

class UserAnswer(BaseModel):
   id: str
   selectedAnswer: str | None = None

class QuizPublic(BaseModel):
   questions: list[Question]
   userAnswers: list[UserAnswer]
   sessionId: str 

class CorrectAnswer(BaseModel):
   id: str
   correctAnswer: str

class QuizSubmission(BaseModel):
   answers: list[UserAnswer]
   seconds: int
   sessionId: str 

class QuestionResult(BaseModel):
   id: str
   description: str
   selectedAnswer: str | None
   correctAnswer: str
   isCorrect: bool

class QuizResult(BaseModel):
   score: int
   points: int
   questions: list[QuestionResult]

class DataPayload(BaseModel):
   answersResult: Question
   correctAnswer: CorrectAnswer

class QuizGeneratedData(BaseModel):
   questions: list[Question]
   correct_answers: list[CorrectAnswer]