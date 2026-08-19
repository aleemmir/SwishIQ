from pydantic import BaseModel
from sqlmodel import Field
from sqlalchemy import Column, JSON

class GuessGameInitial(BaseModel):
   hint: str
   players: list[str]

class UserGuess(BaseModel):
  guess: str
  isCorrect: bool | None = None

class GuessSubmission(BaseModel):
  guesses: list[UserGuess]
  seconds: int

class GuessRespone(BaseModel):
  isCorrect: bool
  nextHint: str | None = None
  gameOver: bool
  playerName: str | None = None
  points: int | None = None
