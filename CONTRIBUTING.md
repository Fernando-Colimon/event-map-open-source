# Contributing to Loop

Thanks for helping out. Set the project up with the Quick start in the [README](README.md) first.

## Workflow

1. Pick something from [docs/ROADMAP.md](docs/ROADMAP.md) or an open issue. Comment so nobody doubles up.
2. Fork the repo (teammates can branch directly), then branch from `main`: `feature/short-name`, `fix/short-name`, or `docs/short-name`.
3. Keep PRs small and focused on one thing.
4. Open a PR using the template. CI must pass and one teammate must review before merging.

## Conventions

**Frontend**
- Pages live in `src/app/<route>/page.js`; add `"use client"` only when you need state or effects.
- Use the one API helper at `src/lib/api.js`. Do not add new fetch calls with hardcoded URLs.
- Protected pages call `useAuth()`.
- Tailwind only. Brand colors are orange and green on a light background. Use Lucide icons, no emojis.
- Run `npm run lint` and `npm run build` before pushing.

**Backend**
- Routes go in `api/routers/`, request/response shapes in `schemas.py`, tables in `models.py`.
- Protect routes with `Depends(get_current_user)`.
- New tables are created when the API starts. For a new column on an existing table, also add it to `ADDED_COLUMNS` in `api/db_setup.py`. Renames, type changes and removals need a manual migration. Call out any model change in your PR.
- Check your endpoint at http://127.0.0.1:8010/docs.

## Secrets

Never commit `.env`, `.env.local`, or `.venv`. Only the `.env.example` files are tracked. If a secret is ever pushed, rotate it.

## Commit messages

Short and imperative: `Add event category column`, `Fix login redirect loop`.
