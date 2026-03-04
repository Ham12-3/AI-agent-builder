# AgentFlow - AI Agent Builder

Visual workflow builder for AI agents. Build, connect, and run multi-step AI workflows.

## Architecture

- **Frontend**: Next.js (App Router) + Tailwind CSS + React Flow
- **Backend**: FastAPI + SQLAlchemy + PostgreSQL
- **Queue**: Redis + RQ (async execution, with sync fallback)
- **Auth**: JWT (email/password)

## Prerequisites

- Python 3.12+
- Node.js 18+
- Docker & Docker Compose (for Postgres + Redis)

## Quick Start

### 1. Start infrastructure (Postgres + Redis)

```powershell
docker compose up -d postgres redis
```

This starts:
- **PostgreSQL 16** on `localhost:5433` (port 5433 to avoid conflicts with local Postgres)
- **Redis 7** on `localhost:6379`

### 2. Backend setup

```powershell
cd backend
copy .env.example .env        # then edit .env with your OPENAI_API_KEY
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The backend runs on `http://localhost:8000`. On startup you should see:

```
INFO:     Database connected: PostgreSQL 16.x ...
INFO:     Application startup complete.
```

Verify: `http://localhost:8000/health` should return `{"status":"ok","database":"connected"}`

API docs: `http://localhost:8000/docs`

### 3. Seed demo data (optional)

```powershell
cd backend
python seed.py
```

Creates demo user: `demo@agentflow.dev` / `demo1234`

### 4. Frontend setup

```powershell
cd app
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`.

## DATABASE_URL Reference

| Context | DATABASE_URL |
|---|---|
| Local dev (backend on Windows) | `postgresql+psycopg://agentflow:agentflow@localhost:5433/agentflow` |
| Docker Compose (backend in container) | `postgresql+psycopg://agentflow:agentflow@postgres:5432/agentflow` |

### Port 5432 conflict on Windows

If you have a local Postgres service (e.g., PostgreSQL 17) already using port 5432,
Docker's Postgres is mapped to **port 5433** instead. The `.env` and `docker-compose.yml`
are configured for this setup.

**Alternative**: stop the local service and change Docker back to port 5432:

```powershell
# Stop local Postgres (requires admin PowerShell)
Stop-Service postgresql-x64-17

# Then change docker-compose.yml ports from "5433:5432" to "5432:5432"
# And update .env DATABASE_URL to use port 5432
```

## Setting up Postgres manually (without Docker)

If you prefer using your local Postgres installation, run these SQL commands
as a superuser (`postgres` user):

```sql
-- Create the application role
CREATE ROLE agentflow WITH LOGIN PASSWORD 'agentflow';

-- Create the database
CREATE DATABASE agentflow OWNER agentflow;

-- Connect to the new database and set up permissions
\c agentflow
GRANT ALL PRIVILEGES ON SCHEMA public TO agentflow;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO agentflow;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO agentflow;
```

Then set `DATABASE_URL=postgresql+psycopg://agentflow:agentflow@localhost:5432/agentflow` in `backend/.env`.

## Full Docker Compose (all services)

```powershell
docker compose up -d
```

Starts Postgres, Redis, backend API, and RQ worker all in containers.

## Project Structure

```
backend/
  app/
    api/          # FastAPI route handlers
    core/         # Config, database, security, dependencies
    models/       # SQLAlchemy models
    schemas/      # Pydantic request/response schemas
    services/     # Workflow runner engine
  seed.py         # Demo data seeder
  worker.py       # RQ worker entry point

app/              # Next.js frontend
  src/
    app/          # Pages (login, dashboard, workflow editor, runs)
    components/   # React components (nodes, palette, config panel, logs)
    lib/          # API client
    store/        # Zustand auth store
```
