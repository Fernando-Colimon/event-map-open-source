# Roadmap

Tags: **[FE]** frontend, **[BE]** backend, **[DB]** database, **[Ops]** infra. Items marked GFT are good first tasks.

## Core features
- [ ] **[DB][BE]** Persist event category (add `category` column and schema field; `create-event` already collects it but does not send it). GFT
- [ ] **[FE][BE]** Real coordinates: geocode the address on create-event instead of sending lat/lng `0`.
- [ ] **[BE][FE]** RSVP: endpoints to join/leave an event and return a real attendee count (currently hardcoded 0).
- [ ] **[BE]** Add `status` column to `EventInvite` if missing (events router references it).
- [ ] **[FE]** Friends: wire add-friend, accept/decline requests, and friends list to the API.
- [ ] **[FE]** Profile: show real user data and their events.
- [ ] **[FE]** Redesign remaining pages (friends, profile, map) to the orange/green style used on landing/login/events.

## Quality and safety
<<<<<<< HEAD
- [x] **[FE]** Delete the duplicate `src/services/api.js`; keep `src/lib/api.js`.
- [x] **[FE]** Read the API base URL from `NEXT_PUBLIC_API_BASE_URL` everywhere.
=======
- [ ] **[FE]** Delete the duplicate `src/services/api.js`; keep `src/lib/api.js`. GFT
- [ ] **[FE]** Read the API base URL from `NEXT_PUBLIC_API_URL` everywhere. GFT
>>>>>>> e3caa9ac117757e2889b2c4444633aba3bd4137d
- [ ] **[BE]** Replace deprecated pydantic `orm_mode` with `from_attributes`. GFT
- [ ] **[BE]** Add Alembic migrations.
- [ ] **[BE]** Tests with pytest for auth and events.
- [ ] **[FE]** Component/e2e tests.
- [ ] **[BE][FE]** Move the token to an httpOnly cookie, add refresh tokens.
- [ ] **[BE]** Rate-limit login; restrict CORS origins via env var.

## Deployment
- [ ] **[Ops]** Dockerfile for the API.
- [ ] **[Ops]** Deploy API (Cloud Run or similar) with managed Postgres/PostGIS.
<<<<<<< HEAD
- [ ] **[Ops]** Deploy frontend (Vercel) and set `NEXT_PUBLIC_API_BASE_URL`.
=======
- [ ] **[Ops]** Deploy frontend (Vercel) and set `NEXT_PUBLIC_API_URL`.
>>>>>>> e3caa9ac117757e2889b2c4444633aba3bd4137d
- [ ] **[Ops]** Production secrets, HTTPS, custom domain.
