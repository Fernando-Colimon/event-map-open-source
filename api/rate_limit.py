"""Slow down password guessing and mass sign-ups.

Counts live in the database because the API may run as many short-lived
copies that don't share memory.
"""
import hashlib
import hmac
import os
from datetime import datetime, timedelta

from fastapi import HTTPException, Request
from sqlalchemy.orm import Session

import models
from config import SECRET_KEY


def client_ip(request: Request) -> str:
    # Vercel sets x-real-ip itself. Elsewhere a visitor could fake the header.
    if os.getenv("VERCEL"):
        return request.headers.get("x-real-ip", "unknown")
    return request.client.host if request.client else "unknown"


def rate_key(*parts: str) -> str:
    """A keyed hash, so emails and IP addresses are never stored here."""
    return hmac.new(SECRET_KEY.encode(), "|".join(parts).encode(), hashlib.sha256).hexdigest()


def check(db: Session, key: str, limit: int, minutes: int) -> None:
    since = datetime.utcnow() - timedelta(minutes=minutes)
    used = db.query(models.RateLimitHit).filter(
        models.RateLimitHit.key == key,
        models.RateLimitHit.created_at > since,
    ).count()
    if used >= limit:
        raise HTTPException(
            status_code=429,
            detail="Too many attempts. Please wait a few minutes and try again.",
            headers={"Retry-After": str(minutes * 60)},
        )


def record(db: Session, *keys: str) -> None:
    db.query(models.RateLimitHit).filter(
        models.RateLimitHit.created_at < datetime.utcnow() - timedelta(days=1)
    ).delete()
    db.add_all([models.RateLimitHit(key=key) for key in keys])
    db.commit()
