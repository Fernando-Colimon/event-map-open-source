# Roadmap

Tags: **[FE]** frontend, **[BE]** backend, **[DB]** database, **[Ops]** infra. Items marked GFT are good first tasks.

## Core features
- [x] **[DB][BE]** Persist event category (column, validation, create form, events filter).
- [x] **[FE]** Real coordinates: create-event geocodes the address (Nominatim).
- [ ] **[BE][FE]** RSVP: endpoints to join/leave an event and return a real attendee count (currently hardcoded 0).
- [ ] **[BE]** Add `status` column to `EventInvite` if missing (events router references it).
- [ ] **[FE]** Friends: wire add-friend, accept/decline requests, and friends list to the API.
- [ ] **[FE]** Profile: show real user data and their events.
- [x] **[FE]** Redesign remaining pages (friends, profile, map) to the orange/green style used on landing/login/events.

## Quality and safety
- [x] **[FE]** Delete the duplicate `src/services/api.js`; keep `src/lib/api.js`.
- [x] **[FE]** Read the API base URL from `NEXT_PUBLIC_API_BASE_URL` everywhere.
- [ ] **[BE]** Replace deprecated pydantic `orm_mode` with `from_attributes`. GFT
- [ ] **[BE]** Add Alembic migrations.
- [ ] **[BE]** Tests with pytest for auth and events.
- [ ] **[FE]** Component/e2e tests.
- [ ] **[BE][FE]** Move the token to an httpOnly cookie, add refresh tokens.
- [ ] **[BE]** Rate-limit login; restrict CORS origins via env var.

## Deployment
- [x] **[Ops]** Dockerfile for the API (`api/Dockerfile`).
- [ ] **[Ops]** Deploy API to Cloud Run with Neon Postgres (see docs/DEPLOY.md).
- [ ] **[Ops]** Deploy frontend to Vercel and set `NEXT_PUBLIC_API_BASE_URL` (see docs/DEPLOY.md).
- [ ] **[Ops]** Production secrets, HTTPS, custom domain.
