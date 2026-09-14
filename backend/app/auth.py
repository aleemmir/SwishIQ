import os
from datetime import datetime, timedelta, timezone
from typing import Annotated
from dotenv import load_dotenv
import jwt
import uuid
from fastapi import Depends, HTTPException, status, Header
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel
from sqlmodel import select, delete
from app.db import SessionDep
from app.models.dbModels import User, RefreshToken

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 30

password_hash = PasswordHash.recommended()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class SignUp(BaseModel):
    username: str
    password: str

class Login(BaseModel):
    username: str
    password: str

class UserPublic(BaseModel):
    id: int
    username: str

class AuthTokens(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

def verify_password(plain_password, hashed_password) -> bool:
    return password_hash.verify(plain_password, hashed_password)

def get_password_hash(password) -> str:
    return password_hash.hash(password)

def get_user_by_username(session: SessionDep, username: str) -> User | None:
    user = session.exec(select(User).where(User.username == username))
    return user.first()

def get_user_by_id(session: SessionDep, user_id: int) -> User | None:
    user = session.exec(select(User).where(User.id == user_id))
    return user.first()

DUMMY_HASH = get_password_hash('dummy-password')

def authenticate_user(session: SessionDep, username: str, password: str) -> User | None:
    user = get_user_by_username(session, username)
    if not user:
        verify_password(password, DUMMY_HASH)
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

def create_jwt_token(data: dict, expires_delta: timedelta) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def login_user(session: SessionDep, username: str, password: str) -> AuthTokens:
    user = authenticate_user(session, username, password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_jwt_token(
        data={"sub": str(user.id), "token_type": "access"},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    jti = str(uuid.uuid4())

    refresh_expires_delta = timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_expire_at = datetime.now(timezone.utc) + refresh_expires_delta

    refresh_token = create_jwt_token(
        data={"sub": str(user.id), "token_type": "refresh", "jti": jti},
        expires_delta=refresh_expires_delta
    )

    session.add(RefreshToken(
        user_id=user.id,
        jti=jti,
        expires_at=refresh_expire_at
    ))
    session.commit()

    return AuthTokens(access_token=access_token, refresh_token=refresh_token, token_type="bearer")

def registerUser(session: SessionDep, username: str, password: str) -> UserPublic:
    existingUser = session.exec(select(User).where(User.username == username)).first()

    if existingUser is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username is already registered"
        )

    hashed_password = get_password_hash(password)

    user = User(
        username=username,
        hashed_password=hashed_password
    )

    session.add(user)
    session.commit()
    session.refresh(user)

    return UserPublic(id=user.id, username=user.username)

def as_aware_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt

def get_refresh_token_by_jti(session: SessionDep, jti: str) -> RefreshToken | None:
    statement = select(RefreshToken).where(RefreshToken.jti == jti)
    return session.exec(statement).first()

def revoke_refresh_token(session: SessionDep, refresh_token: RefreshToken) -> None:
    refresh_token.revoked_at = datetime.now(timezone.utc)
    session.add(refresh_token)
    session.commit()

def logoutUser(session: SessionDep, refresh_token: str):
    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])

        token_type = payload.get("token_type")
        if token_type != "refresh":
            return

        jti = payload.get("jti")
        if jti is None:
            return

        refresh_token_data = get_refresh_token_by_jti(session, jti)

        if refresh_token_data and refresh_token_data.revoked_at is None:
            revoke_refresh_token(session, refresh_token_data)

    except InvalidTokenError:
        return
    
def delete_expired_refresh_tokens(session: SessionDep) -> None:
    statement = delete(RefreshToken).where(
        RefreshToken.expires_at < datetime.now(timezone.utc)
    )
    session.exec(statement)
    session.commit()

def refreshUser(session: SessionDep, refresh_token: str) -> AuthTokens:
    delete_expired_refresh_tokens(session)

    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if payload.get("token_type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
        )
    
    jti = payload.get("jti")
    user_id = payload.get('sub')
    if jti is None or user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed token payload",
        )

    user_id = int(user_id)

    refresh_token_data = get_refresh_token_by_jti(session, jti)

    if refresh_token_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not recognized",
        )

    if refresh_token_data.revoked_at is not None:
        revoke_refresh_token(session, refresh_token_data)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has already been used",
        )

    if as_aware_utc(refresh_token_data.expires_at) <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token expired",
        )

    user = get_user_by_id(session, user_id)

    if user is None:
        revoke_refresh_token(session, refresh_token_data)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User no longer exists",
        )

    revoke_refresh_token(session, refresh_token_data)

    new_access_token = create_jwt_token(
        data={"sub": str(user.id), "token_type": "access"},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    new_jti = str(uuid.uuid4())
    refresh_expires_delta = timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_expire_at = datetime.now(timezone.utc) + refresh_expires_delta

    new_refresh_token = create_jwt_token(
        data={"sub": str(user.id), "token_type": "refresh", "jti": new_jti},
        expires_delta=refresh_expires_delta
    )

    session.add(RefreshToken(
        user_id=user.id,
        jti=new_jti,
        expires_at=refresh_expire_at
    ))
    session.commit()

    return AuthTokens(access_token=new_access_token, refresh_token=new_refresh_token, token_type="bearer")

# Needed incase for Profile endpoint

async def get_current_user(session: SessionDep, token: Annotated[str, Depends(oauth2_scheme)]) -> UserPublic:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("token_type") != "access":
            raise credentials_exception
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        try:
            user_id = int(user_id)
        except (TypeError, ValueError):
            raise credentials_exception
    except InvalidTokenError:
        raise credentials_exception
    user = get_user_by_id(session, user_id=user_id)
    if user is None:
        raise credentials_exception
    return UserPublic(id=user.id, username=user.username)

async def get_current_user_optional(session: SessionDep, authorization: Annotated[str | None, Header()] = None) -> UserPublic | None:
    if authorization is None or not authorization.startswith("Bearer "):
        return None

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        return None

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("token_type") != "access":
            return None
        user_id = payload.get("sub")
        if user_id is None:
            return None
        try:
            user_id = int(user_id)
        except (TypeError, ValueError):
            return None
    except InvalidTokenError:
        return None

    user = get_user_by_id(session, user_id=user_id)
    if user is None:
        return None
    return UserPublic(id=user.id, username=user.username)