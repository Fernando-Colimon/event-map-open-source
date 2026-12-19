# Roadmap

Tags: **[FE]** frontend, **[BE]** backend, **[DB]** database, **[Ops]** infra. Items marked GFT are good first tasks.

## Core features
- [x] **[DB][BE]** Persist event category (column, validation, create form, events filter).
- [x] **[FE]** Real coordinates: create-event geocodes the address (Nominatim).
- [x] **[BE][FE]** RSVP: join/leave an event, with real attendee counts and capacity limits.
- [x] **[BE]** `status` column on `EventInvite`.
- [x] **[FE]** Friends: wire add-friend, accept/decline requests, and friends list to the API.
- [x] **[FE]** Profile: real user data, with tabs for created and attending events.
- [x] **[BE][FE]** Event banners: a default per category, or an uploaded image.
- [x] **[FE]** Redesign remaining pages (friends, profile, map) to the orange/green style used on landing/login/events.
- [ ] **[FE]** Show the category and banner in the map popups. GFT
- [ ] **[FE]** Category filter on the map page. GFT
- [ ] **[FE]** Add an Invites link to the tabs on the friends page. GFT
- [ ] **[BE][FE]** Edit an event after creating it.
- [ ] **[BE][FE]** Show who is attending an event.
- [ ] **[BE][FE]** Display names and profile pictures.

## Quality and safety
- [x] **[FE]** Delete the duplicate `src/services/api.js`; keep `src/lib/api.js`.
- [x] **[FE]** Read the API base URL from `NEXT_PUBLIC_API_BASE_URL` everywhere.
- [ ] **[BE]** Replace deprecated pydantic `orm_mode` with `from_attributes`. GFT
- [ ] **[BE]** Replace `api/db_setup.py` with Alembic migrations.
- [ ] **[BE]** Tests with pytest for auth and events.
- [ ] **[FE]** Component/e2e tests.
- [ ] **[BE][FE]** Move the token to an httpOnly cookie, add refresh tokens.
- [x] **[BE]** Restrict CORS origins via env var.
- [ ] **[BE]** Rate-limit login and image uploads.

## Deployment
- [x] **[Ops]** Dockerfile for the API (`api/Dockerfile`).
- [ ] **[Ops]** Deploy API to Cloud Run with Neon Postgres (see docs/DEPLOY.md).
- [ ] **[Ops]** Deploy frontend to Vercel and set `NEXT_PUBLIC_API_BASE_URL` (see docs/DEPLOY.md).
- [ ] **[Ops]** Production secrets, HTTPS, custom domain.
