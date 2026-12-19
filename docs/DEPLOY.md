# Deploying Loop

Production layout:

| Piece | Service | Notes |
|---|---|---|
| Database | Neon (managed Postgres) | free tier; no PostGIS needed |
| API | Google Cloud Run | built from `api/Dockerfile` by `gcloud`, you don't need Docker installed |
| Frontend | Vercel | auto-deploys from GitHub on every push to `main` |

`docker-compose.yml` is only for local development. Production does not use it.

## You need
- Google account with billing enabled (Cloud Run has a free tier, but requires a billing account)
- [gcloud CLI](https://cloud.google.com/sdk/docs/install)
- Accounts at [neon.tech](https://neon.tech) and [vercel.com](https://vercel.com) (sign in with GitHub)

## 1. Database (Neon)
1. Create a project. Pick a region close to your Cloud Run region (US East if you use `us-east1`).
2. Copy the **connection string**. It looks like `postgresql://user:pass@ep-xxxx.neon.tech/neondb?sslmode=require`.
3. Nothing else to do: the API creates the tables the first time it starts.

## 2. API (Cloud Run)
```powershell
gcloud auth login
gcloud projects create loop-prod-12345          # pick any unique id, or reuse a project
gcloud config set project loop-prod-12345
# link a billing account in the console: https://console.cloud.google.com/billing
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

Create the production settings file (it is git-ignored, never commit it):
```powershell
cd api
copy env.prod.example.yaml env.prod.yaml
python -c "import secrets; print(secrets.token_hex(32))"   # paste as SECRET_KEY
```
Edit `env.prod.yaml`: set `DATABASE_URL` (Neon string) and `SECRET_KEY`. Leave `CORS_ORIGINS` for now.

Deploy:
```powershell
gcloud run deploy loop-api --source . --region us-east1 --allow-unauthenticated --env-vars-file env.prod.yaml
```
It prints a **Service URL** like `https://loop-api-xxxxx-ue.a.run.app`. Check it:
- `<url>/health` returns `{"status":"ok"}`
- `<url>/docs` shows the API docs

## 3. Frontend (Vercel)
1. **Add New, Project**, import the GitHub repo. Framework is detected as Next.js; keep the defaults.
2. Add an environment variable **before** the first deploy (it is baked in at build time):
   `NEXT_PUBLIC_API_BASE_URL` = the Cloud Run Service URL (no trailing slash)
3. Deploy. You get a URL like `https://loop-xxxx.vercel.app`.

## 4. Allow the frontend to call the API (CORS)
Put the Vercel URL in `api/env.prod.yaml`:
```yaml
CORS_ORIGINS: "https://loop-xxxx.vercel.app"
```
Then redeploy the API. `--env-vars-file` replaces ALL variables, so keep every key in the file:
```powershell
gcloud run deploy loop-api --source . --region us-east1 --allow-unauthenticated --env-vars-file env.prod.yaml
```
Add a custom domain later the same way (comma-separate multiple origins).

## 5. Smoke test
On the Vercel URL: register, log in, create an event with a category, see it on `/events`, open `/map`, delete it. If something fails, open the browser dev tools Network tab:
- CORS error: step 4 not done or the origin has a typo/trailing slash.
- Calls go to `127.0.0.1:8010`: `NEXT_PUBLIC_API_BASE_URL` was not set before the build. Set it, then redeploy in Vercel.
- 500 from the API: `gcloud run services logs read loop-api --region us-east1 --limit 50`

## Shipping updates
- Frontend: push to `main`, Vercel redeploys.
- API: rerun the `gcloud run deploy ...` command from `api/`.
- Database changes: the API adds new tables, and the columns listed in `api/db_setup.py`, when it starts. Renames, type changes and removals must be done by hand in the Neon SQL editor.

## Before real users
- Do not run `seed.py` against production: it creates `demo@loop.dev` with a public password.
- Rotate any secret ever pasted in chat or committed (database passwords, `SECRET_KEY`).
- Neon's free tier suspends idle databases, so the first request after a quiet period is a second or two slower.
- Uploaded banners are stored in the database (about 100-200 KB each), so they count toward your Neon storage limit.
- Known gaps (see ROADMAP): tokens are in localStorage and a JS-readable cookie, there is no login rate limit, and there are no automated backups beyond what Neon provides.
