# Loop

Loop is an open-source event map. Find what's happening near you, RSVP, and invite friends.

- **Frontend:** Next.js (App Router, JavaScript), Tailwind CSS, TanStack Query, Lucide icons, MapLibre
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL + PostGIS, JWT auth

## Quick start

You need: **Node 20+**, **Python 3.11+**, and **Docker** (for the database).

```bash
# 1. Database (Postgres + PostGIS on localhost:5432)
docker compose up -d

# 2. Backend (http://127.0.0.1:8010, docs at /docs)
cd api
cp .env.example .env
python -m venv ../.venv
# Windows PowerShell: ..\.venv\Scripts\Activate.ps1      macOS/Linux: source ../.venv/bin/activate
pip install -r requirements.txt
python seed.py                      # optional: demo users + events
python -m uvicorn main:app --reload --port 8010

# 3. Frontend (http://localhost:3000), in a second terminal
cd ..
cp .env.example .env.local
npm install
npm run dev
```

Demo login after seeding: `demo@loop.dev` / `password123`

No Docker? Install PostgreSQL with PostGIS yourself, create a database called `eventmap`, and put its URL in `api/.env`.

## Project layout

```
api/                 FastAPI backend
  main.py            app + CORS
  models.py          SQLAlchemy models
  schemas.py         Pydantic request/response models
  security.py        password hashing + JWT
  dependencies.py    get_db, get_current_user
  routers/           auth.py, events.py
  seed.py            demo data
src/
  app/               Next.js pages (landing, login, events, create-event, friends, profile, map)
  components/        shared UI (BottomNav, ...)
  hooks/useAuth.js   client-side route protection
  lib/api.js         API helper
docs/ROADMAP.md      what's left to build
```

## How auth works

Login returns a JWT. The frontend stores it in `localStorage` and a cookie, and `useAuth` redirects to `/login` when it is missing or expired. The backend reads it via `get_current_user`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Good first tasks are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Troubleshooting

<<<<<<< HEAD
- **"Failed to fetch"**: backend not running on port 8010, or `NEXT_PUBLIC_API_BASE_URL` is wrong.
=======
- **"Failed to fetch"**: backend not running on port 8010, or `NEXT_PUBLIC_API_URL` is wrong.
>>>>>>> e3caa9ac117757e2889b2c4444633aba3bd4137d
- **`DATABASE_URL` is None**: you haven't created `api/.env`.
- **Password hashing errors**: use the pinned `requirements.txt`; the project uses `pbkdf2_sha256`, not bcrypt.
- **Login loops back to /login**: clear the `token` cookie and localStorage, then log in again.
