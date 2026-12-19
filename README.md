# Loop

Loop is an open-source event map. Find what's happening near you, RSVP, and invite friends.

**What works today**

- Sign up, log in, and create events with an address that becomes a map pin
- Browse events as a list or on the map, with search and category filters
- RSVP, with attendee counts and capacity limits
- A default banner for every category, or upload your own image
- Public, private, and invite-only events, plus friends and invites
- A profile with the events you created and the ones you're attending

- **Frontend:** Next.js (App Router, JavaScript), Tailwind CSS, TanStack Query, Lucide icons, MapLibre
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT auth

## Quick start

You need: **Node 20+**, **Python 3.11+**, and **Docker** (for the database).

```bash
git clone https://github.com/Fernando-Colimon/event-map-open-source.git
cd event-map-open-source

# 1. Database (Postgres on localhost:5432)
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

No Docker? Install PostgreSQL yourself (or use a free [Neon](https://neon.tech) database) and put its URL in `api/.env`. PostGIS is not required.

You need both the API and the website running. Check the API at http://127.0.0.1:8010/health. Only run `seed.py` on a database used for development, because the demo password is public.

## Project layout

```
api/                 FastAPI backend
  main.py            app + CORS
  models.py          SQLAlchemy models
  schemas.py         Pydantic request/response models
  security.py        password hashing + JWT
  dependencies.py    get_db, get_current_user
  db_setup.py        creates missing tables and columns on startup
  routers/           auth, events (+ RSVP), banners, friends, invites, users
  seed.py            demo data
src/
  app/               Next.js pages (landing, login, register, events, create-event, map, friends, add-friend, invites, profile)
  components/        shared UI (EventBanner, EventDetails, BottomNav, Navbar)
  hooks/useAuth.js   client-side route protection
  lib/api.js         API helper, all backend calls go through here
  lib/categories.js  event categories and their default banners
docs/ROADMAP.md      what's left to build
docs/DEPLOY.md       how to deploy with Neon, Cloud Run and Vercel
```

## How auth works

Login returns a JWT. The frontend stores it in `localStorage` and a cookie, and `useAuth` redirects to `/login` when it is missing or expired. The backend reads it via `get_current_user`.

## Contributing

New contributors are welcome, including first-timers. Fork the repo, pick something from [docs/ROADMAP.md](docs/ROADMAP.md) (items marked **GFT** are good first tasks), and read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Troubleshooting

- **"Failed to fetch"**: the API is not running on port 8010, or `NEXT_PUBLIC_API_BASE_URL` is wrong.
- **"DATABASE_URL is not set"**: you haven't created `api/.env`.
- **Old or black styles after pulling changes**: stop the website, delete the `.next` folder, and run `npm run dev` again.
- **Password hashing errors**: reinstall from `requirements.txt`; the project uses `pbkdf2_sha256`, not bcrypt.
- **Login loops back to /login**: clear the `token` cookie and localStorage, then log in again.
