import os
from dotenv import load_dotenv

load_dotenv()


def _require(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(
            f"{name} is not set. Copy api/.env.example to api/.env (local) "
            f"or set it as an environment variable (production)."
        )
    return value


DATABASE_URL = _require("DATABASE_URL")
# Hosts hand out "postgres://" or "postgresql://". Name the driver from
# requirements.txt explicitly, because SQLAlchemy's default differs by version.
for _prefix in ("postgres://", "postgresql://"):
    if DATABASE_URL.startswith(_prefix):
        DATABASE_URL = "postgresql+psycopg2://" + DATABASE_URL[len(_prefix):]
        break

SECRET_KEY = _require("SECRET_KEY")

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# Extra allowed browser origins, comma separated. Example (production):
#   CORS_ORIGINS=https://loop.vercel.app,https://www.myloop.com
_default_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
_extra = [o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
CORS_ORIGINS = _default_origins + _extra
