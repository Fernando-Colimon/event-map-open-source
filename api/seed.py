"""Seed demo data: python seed.py  (run from the api/ folder)

Safe to re-run: skips anything that already exists.
Field names follow models.py; if a model changes, adjust here.
"""
from datetime import datetime, timedelta

from database import SessionLocal
from db_setup import init_db
import models
from security import hash_password  # adjust the name if security.py differs

DEMO_PASSWORD = "password123"

USERS = [
    ("demo@loop.dev", "demo"),
    ("sam@loop.dev", "sam"),
    ("alex@loop.dev", "alex"),
]

EVENTS = [
    ("Sunrise Hike at Bear Mountain", "Meet at the trailhead for a casual sunrise hike.", "Bear Mountain, NY", "Outdoor"),
    ("Saturday Farmers Market Meetup", "Grab coffee and wander the stalls together.", "Union Square, NYC", "Food"),
    ("Pickup Soccer in the Park", "All levels welcome. Bring water.", "Central Park, NYC", "Sports"),
    ("Kayaking on the Hudson", "Gear provided. Beginners welcome.", "Hudson River, NY", "Outdoor"),
]


def main():
    init_db()
    db = SessionLocal()
    try:
        users = []
        for email, name in USERS:
            user = db.query(models.User).filter(models.User.email == email).first()
            if not user:
                kwargs = {"email": email, "hashed_password": hash_password(DEMO_PASSWORD)}
                if hasattr(models.User, "username"):
                    kwargs["username"] = name
                user = models.User(**kwargs)
                db.add(user)
                db.flush()
            users.append(user)

        for i, (title, desc, location, category) in enumerate(EVENTS):
            if db.query(models.Event).filter(models.Event.title == title).first():
                continue
            start_time = datetime.utcnow() + timedelta(days=i + 1)
            db.add(models.Event(
                title=title,
                description=desc,
                category=category,
                creator_user_id=users[i % len(users)].id,
                location_name=location,
                latitude=40.7 + i * 0.01,
                longitude=-74.0 + i * 0.01,
                start_time=start_time,
                end_time=start_time + timedelta(hours=2),
            ))

        db.commit()
        print(f"Seeded. Log in with demo@loop.dev / {DEMO_PASSWORD}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
