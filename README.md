# SwishIQ

A full-stack NBA trivia web application featuring On The Clock, a quiz mode, and **Unmask The Star**, a myster player guessing mode.

## Features
- **On The Clock** - A trivia quiz mode that generates 10 trivia questions about the past and present NBA
- **Unmask The All-Star** - A mystery player guessing mode where you guess the mystery NBA player from progressively revealed clues
- **Leaderboard** - Shows top 100 global games played for each mode
- **Token Based Auth** - JWT login and signup with access and refresh token rotation
- **Dynamic Data Generation** - Uses Pandas to parse and cache csv's to dynamically generate data for both the Quiz and Mystery Player game modes.

## Tech Stack
- **Frontend:** React, Typescript, TailwindCSS, shadcn/ui
- **Backend:** FastAPI, Pydantic, Pandas
- **Database:** Sqlite

## How it works
- NBA data from kaggle csv datasets are loaded and cached with Pandas to dynamically generate data for both On The Clock and Unmask The Star.
- A FastAPI backend exposes REST endpoints for gamplay, leaderboard data and user profiles. Pydantic models validate requests and responses.
- JWT authentication which uses short-lived access tokens paired with refresh tokens. On the frontend a React Context provider manages authentication state.

## Running the Project

### Backend
This project uses [uv] for Python package management

```bash
cd backend
uv sync
uv run fastapi dev main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

