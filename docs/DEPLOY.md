# Deploying Loop

Production layout:

| Piece | Service | Notes |
|---|---|---|
| Database | Neon (managed Postgres) | free tier; no PostGIS needed |
| Website and API | Vercel | one project, one domain, deployed from GitHub on every push to `main` |

`vercel.json` defines two services: `app` (Next.js, everything) and `api` (FastAPI, everything under `/api/`). The browser calls the API on the website's own domain, so there is no API address or CORS to set up. Vercel services are in beta.

`docker-compose.yml` is only for local development. Production does not use it.

## 1. Database (Neon)
1. Create a project at [neon.tech](https://neon.tech) in **AWS US East (N. Virginia)**, which is next to Vercel's default region.
2. Copy the **pooled** connection string (its host contains `-pooler`).
3. Nothing else to do: the API creates the tables the first time it starts.

## 2. Website and API (Vercel)
1. Sign in at [vercel.com](https://vercel.com) with GitHub, choose **Add New, Project**, and import the repo. Keep Root Directory as `./` and leave the build settings alone.
2. Add these environment variables:
   - `DATABASE_URL`: the Neon connection string
   - `SECRET_KEY`: the output of `python -c "import secrets; print(secrets.token_hex(32))"`
3. Do **not** set `NEXT_PUBLIC_API_BASE_URL`. It would point the website away from `/api`.
4. Deploy. You get a URL like `https://loop-xxxx.vercel.app`.

Never give a secret a name starting with `NEXT_PUBLIC_`: those values are sent to every visitor. Preview deployments use the same database unless you give the Preview environment its own `DATABASE_URL`.

## 3. Smoke test
- `<url>/api/health` returns `{"status":"ok"}`, and `<url>/api/docs` shows the API docs.
- Register, log in, create an event with a category, see it on `/events`, open `/map`, delete it.

If something fails:
- 500 from `/api/health`: open the project's logs in Vercel. A missing `DATABASE_URL` or `SECRET_KEY` is named there.
- Calls go to another address: remove `NEXT_PUBLIC_API_BASE_URL` in Vercel, then redeploy.

## Shipping updates
- Push to `main`. Vercel redeploys the website and the API together.
- Database changes: the API adds new tables, and the columns listed in `api/db_setup.py`, when it starts. Renames, type changes and removals must be done by hand in the Neon SQL editor.

## Alternative: API on Google Cloud Run
The API can also run from `api/Dockerfile`. Copy `api/env.prod.example.yaml` to `api/env.prod.yaml` (git-ignored), fill it in with your website's address as `CORS_ORIGINS`, then run this from `api/`:
```powershell
gcloud run deploy loop-api --source . --region us-east1 --allow-unauthenticated --env-vars-file env.prod.yaml
```
Set `NEXT_PUBLIC_API_BASE_URL` in Vercel to the Service URL it prints (no trailing slash) and redeploy the website.

## Before real users
- Do not run `seed.py` against production: it creates `demo@loop.dev` with a public password.
- Rotate any secret ever pasted in chat or committed (database passwords, `SECRET_KEY`).
- Neon's free tier suspends idle databases, so the first request after a quiet period is a second or two slower.
- Uploaded banners are stored in the database (about 100-200 KB each), so they count toward your Neon storage limit.
- Known gaps (see ROADMAP): tokens are in localStorage and a JS-readable cookie, there is no login rate limit, and there are no automated backups beyond what Neon provides.
