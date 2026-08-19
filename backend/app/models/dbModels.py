from datetime import datetime, timezone
from sqlmodel import SQLModel, Field
from sqlalchemy import Column, JSON

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=utc_now)

class RefreshToken(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    jti: str = Field(unique=True, index=True)
    expires_at: datetime
    revoked_at: datetime | None = Field(default=None)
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

class QuizSessionDB(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    question_id: str
    description: str
    correct_answer: str
    created_at: datetime = Field(default_factory=utc_now)

class GuessResultDB(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int | None = Field(foreign_key="user.id")
    guess_count: int
    is_correct: bool
    mystery_player_name: str
    seconds: int
    points: int | None = None
    played_at: datetime = Field(default_factory=utc_now)

class GuessSessionDB(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    player_name: str
    isActive: str
    position: str
    height_inches: str
    start_year: str
    all_star_selections: str
    colleges: str
    teams: str
    created_at: datetime = Field(default_factory=utc_now)
