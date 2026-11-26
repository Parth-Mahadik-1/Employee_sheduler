# DataStraw Smart Roster — Portfolio Demo

A public, recruiter-friendly version of the DataStraw roster application. Authentication is intentionally removed: visitors choose either the manager experience or an employee experience from the opening screen.

## Demo flow

- **Manager view:** opens the manager dashboard directly. Visitors can inspect roster generation, leave requests, replacement simulation, conflicts, staffing status and reports.
- **Employee view:** initially shows 10 active employees from Supabase. Visitors can search by name, employee ID or designation, select a person and see only that employee's schedule and leave-request history.
- The existing scheduling, coverage and leave business rules are unchanged. Only the entry and identity-selection flow is different.

> Important: manager actions can change roster and leave data. Deploy this public version only with a separate demonstration Supabase project. Never connect it to the production database.

## Project structure

```text
datastraw-roster-portfolio-demo/
├── frontend/                 React + Vite public interface
│   ├── src/
│   ├── .env.example
│   └── vercel.json
├── backend/                  FastAPI roster API
│   ├── app/
│   ├── migrations/
│   ├── tests/
│   ├── .env.example
│   └── index.py              Vercel entry point
├── .gitignore
└── README.md
```

Dependencies, build output, virtual environments, secrets and Git history are not copied into this folder.

## Run locally

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8010
```

Fill the new `backend/.env` with credentials for the **demo** Supabase project. Apply the SQL files from `backend/migrations` in filename order.

### 2. Frontend

In a second terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. The local frontend example already points to `http://127.0.0.1:8010`.

## Environment variables

Backend:

| Variable | Purpose |
| --- | --- |
| `DATA_SOURCE` | Use `supabase` for the live demo data source. |
| `SUPABASE_URL` | Demo Supabase project URL. |
| `SUPABASE_ANON_KEY` | Demo project anonymous key. |
| `SUPABASE_SECRET_KEY` | Demo project server-side service-role key. Never add a public prefix. |
| `CORS_ORIGINS` | Comma-separated allowed frontend URLs. |
| `CORS_ORIGIN_REGEX` | Optional pattern for trusted Vercel preview URLs. |

Frontend:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Public URL of the deployed backend, without a trailing slash. |

Only `VITE_API_BASE_URL` is exposed to the browser. Supabase keys remain in the backend Vercel project.

## Deploy on Vercel

Create two Vercel projects from the same Git repository.

### Backend project

1. Import the repository and set **Root Directory** to `backend`.
2. Keep framework detection automatic. `index.py` exposes the FastAPI application.
3. Add all backend variables shown above.
4. Set `CORS_ORIGINS` to the final frontend URL, for example `https://your-roster-demo.vercel.app`.
5. Deploy and test the backend URL. `/` should return the public-demo service status.

### Frontend project

1. Import the same repository again and set **Root Directory** to `frontend`.
2. Select Vite if Vercel does not detect it automatically.
3. Add `VITE_API_BASE_URL=https://your-backend.vercel.app`.
4. Deploy the frontend.
5. If the frontend URL changed, update backend `CORS_ORIGINS` and redeploy the backend.

## Public-demo safeguards

- No manager password, employee email or browser session is used.
- The employee picker exposes only ID, name and designation.
- The first response is capped at 10 employees; search results are also capped at 10 by the UI.
- The API allows only the configured frontend origins.
- A separate demo database is required because this build intentionally has no authorization gate.

## Verification

Backend tests:

```powershell
cd backend
python -m pytest -q
```

Frontend production build:

```powershell
cd frontend
npm run build
```

## Create and push the repository

Create an empty GitHub repository first, then run the commands in the final section below with its URL. Do not commit `.env` files or service-role keys.
