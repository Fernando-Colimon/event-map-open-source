from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

import models
import rate_limit
import schemas
import security
from dependencies import get_db, get_current_user

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# Checked when the email is unknown, so both kinds of failure take equally long
DUMMY_HASH = security.hash_password("not a real password")


@router.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, request: Request, db: Session = Depends(get_db)):
    ip_key = rate_limit.rate_key("register", rate_limit.client_ip(request))
    rate_limit.check(db, ip_key, limit=20, minutes=60)
    rate_limit.record(db, ip_key)

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = security.hash_password(user.password)

    new_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        display_name=user.name,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.post("/login")
def login(user: schemas.UserLogin, request: Request, db: Session = Depends(get_db)):
    ip = rate_limit.client_ip(request)
    account_key = rate_limit.rate_key("login", user.email.lower(), ip)
    ip_key = rate_limit.rate_key("login", ip)
    rate_limit.check(db, account_key, limit=8, minutes=15)
    rate_limit.check(db, ip_key, limit=50, minutes=15)

    db_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    password_ok = security.verify_password(
        user.password,
        db_user.hashed_password if db_user else DUMMY_HASH
    )
    if not db_user or not password_ok:
        rate_limit.record(db, account_key, ip_key)
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = security.create_access_token(
        data={"sub": db_user.email}
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": db_user.id,
        "email": db_user.email,
    }


@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_info(current_user: models.User = Depends(get_current_user)):
    return current_user