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
- [x] **[FE]** Redesign: paper map look, sticker icons, event tickets.
- [x] **[BE][FE]** Custom map icon for each event, or the event's own photo.
- [x] **[FE]** Category filter on the map page.
- [ ] **[BE][FE]** Google sign-in, email verification and password reset.
- [ ] **[BE][FE]** Shared photo and video albums for friends who went to an event together.
- [ ] **[BE][FE]** Organizer accounts: paid tickets with QR check-in, and event photos and videos shown to people nearby.
- [ ] **[BE][FE]** Report and block, needed before photo sharing opens.
- [ ] **[FE]** Group map stickers that are close together. GFT
- [ ] **[BE][FE]** Edit an event after creating it.
- [ ] **[BE][FE]** Show who is attending an event.
- [x] **[BE][FE]** Display names. Emails are only visible to their owner.
- [ ] **[BE][FE]** Profile pictures.

## Quality and safety
- [x] **[FE]** Delete the duplicate `src/services/api.js`; keep `src/lib/api.js`.
- [x] **[FE]** Read the API base URL from `NEXT_PUBLIC_API_BASE_URL` everywhere.
- [ ] **[BE]** Replace deprecated pydantic `orm_mode` with `from_attributes`. GFT
- [ ] **[BE]** Replace `api/db_setup.py` with Alembic migrations.
- [ ] **[BE]** Tests with pytest for auth and events.
- [ ] **[FE]** Component/e2e tests.
- [ ] **[BE][FE]** Move the token to an httpOnly cookie, add refresh tokens.
- [x] **[BE]** Restrict CORS origins via env var.
- [x] **[BE]** Rate-limit login and sign-up.
- [ ] **[BE]** Rate-limit image uploads. GFT
- [ ] **[BE][FE]** Let people download or delete their account and data.

## Deployment
- [x] **[Ops]** Dockerfile for the API (`api/Dockerfile`).
- [ ] **[Ops]** Deploy the website and API to Vercel with Neon Postgres (see docs/DEPLOY.md).
- [ ] **[Ops]** Production secrets, HTTPS, custom domain.
