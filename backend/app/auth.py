import os
from datetime import datetime, timedelta, timezone
from typing import Annotated
from dotenv import load_dotenv
import jwt
import uuid
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel
from sqlmodel import select
from app.db import SessionDep
from app.models.dbModels import User, RefreshToken


SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 30

load_dotenv()

password_hash = PasswordHash.recommended()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class Signup(BaseModel):
    username: str
    password: str

class Login(BaseModel):
    username: str
    password: str

class UserPublic(BaseModel):
    id: int
    username: str

class Tokens(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str

def verify_password(plain_password, hashed_password) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def get_password_hash(password) -> str:
    return password_hash.hash(password)


def get_user_by_id(session: SessionDep, id: int) -> User | None:
    query = select(User).where(User.id == id)
    return session.exec(query).first()

def get_user_by_username(session: SessionDep, username: str) -> User | None:
    query = select(User).where(User.username == username)
    return session.exec(query).first()

def create_user(session: SessionDep, username: str, password: str) -> UserPublic:
    # See if the user exists
    existing_user = get_user_by_username(session, username)

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username Already Exists.",
        )

    user = User(
        username=username,
        hashed_password=get_password_hash(password),
    )

    session.add(user)
    session.commit()
    session.refresh(user)

def authenticate_user(session: SessionDep, username: str, password: str):
    user = get_user_by_username(session, username)

    if user is None:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    return user


def create_access_token(data: dict) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    claims = data | {"type": "access", "exp": exp}
    token = jwt.encode(claims, SECRET_KEY, algorithm=ALGORITHM)
    return token

def create_refresh_token(data: dict) -> tuple[str, str, datetime]:
    exp = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    jti = str(uuid.uuid4())
    claims = data | {"type": "refresh", "exp": exp, "jti": jti}
    token = jwt.encode(claims, SECRET_KEY, algorithm=ALGORITHM)
    return token, jti, exp

def login_user(session: SessionDep, username: str, pasword: str) -> Tokens:
    user = authenticate_user(session, username, pasword)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token, jti, exp = create_refresh_token(data={"sub": str(user.id)})

    refresh_token_record = RefreshToken(
        user_id=user.id,
        jti=jti,
        expires_at=exp
    )

    session.add(refresh_token_record)
    session.commit()

    return Tokens(access_token=access_token, refresh_token=refresh_token, token_type="bearer")

def get_refresh_token_by_jti(session: SessionDep, jti: str) -> RefreshToken | None:
    query = select(RefreshToken).where(RefreshToken.jti == jti)

def revoke_refresh_token(session: SessionDep, token_record: RefreshToken) -> None:
    token_record.revoked_at = datetime.now(timezone.utc)
    session.add(token_record)
    session.commit()

def as_utc(dt: datetime):
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt 

def refresh_user(session: SessionDep, refresh_token: str) -> Tokens:
    refresh_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid refresh token."
    )

    try: 
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("type")
        if token_type != "refresh":
            raise refresh_exception

        jti = payload.get("jti")
        user_id = payload.get("sub")
        if jti is None or user_id is None:
            raise refresh_exception
        
    except InvalidTokenError:
        raise refresh_exception

    token_record = get_refresh_token_by_jti(session, jti)

    if token_record is None or token_record.revoked_at is not None:
        raise refresh_exception

    if token_record.user_id != int(user_id):
        revoke_refresh_token(session, token_record)
        raise refresh_exception

    if as_utc(token_record.expires_at) <= datetime.now(timezone.utc):
        revoke_refresh_token(session, token_record)
        raise refresh_exception

    user = get_user_by_id(session, int(user_id))

    if user is None:
        revoke_refresh_token(session, token_record)
        raise refresh_exception

    revoke_refresh_token(session, token_record)
    new_access_token = create_access_token(data={"sub": str(user.id)})
    new_refresh_token, new_jti, new_exp = create_refresh_token(data={"sub": str(user.id)})

    new_refresh_token_record = RefreshToken(
        user_id=user.id,
        jti=new_jti,
        expires_at=new_exp
    )

    session.add(new_refresh_token_record)
    session.commit()

    return Tokens(access_token=new_access_token, refresh_token=new_refresh_token, token_type="bearer")


async def get_current_user(session: SessionDep, token: Annotated[str, Depends(oauth2_scheme)]) -> UserPublic:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("type")

        if token_type != "access":
            raise credentials_exception
        
        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

    except InvalidTokenError:
        raise credentials_exception
    
    user = get_user_by_id(session, int(user_id))

    if user is None:
        raise credentials_exception
    
    return UserPublic(id=user.id, username=user.username)

def logout_user(session: SessionDep, refresh_token: str):
    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("type")

        if token_type != "refresh":
            return

        jti = payload.get("jti")

        if jti is None:
            return

        token_record = get_refresh_token_by_jti(session, jti)
        
        if token_record and token_record.revoked_at is None:
            revoke_refresh_token(session, token_record)
    except InvalidTokenError:
        return