from datetime import datetime, timezone
from sqlmodel import SQLModel, Field, Relationship

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=utc_now)

class QuizResultDB(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int | None = Field(foreign_key="user.id")
    score: int
    total_questions: int
    percentage: float
    seconds: int
    points: int | None = None
    played_at: datetime = Field(default_factory=utc_now)

class GuessResultDB(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int | None = Field(foreign_key="user.id")
    guess_count: int
    is_correct: bool
    mystery_player_name: str
    seconds: int
    points: int | None = None
    played_at: datetime = Field(default_factory=utc_now)