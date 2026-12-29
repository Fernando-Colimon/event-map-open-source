from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, banners, events, users, friends, invites
from db_setup import init_db
from config import CORS_ORIGINS

init_db()

# Vercel serves the API under /api and keeps that prefix in the path it sends
# here. With root_path set, /api/events/ and /events/ both reach the same route.
app = FastAPI(title="Event Mapping API", root_path="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(banners.router)
app.include_router(users.router)
app.include_router(friends.router)
app.include_router(invites.router)

@app.get("/")
def root():
    return {"message": "Event Mapping API running"}


@app.get("/health")
def health():
    return {"status": "ok"}
