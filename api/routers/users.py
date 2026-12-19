from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
import schemas
from dependencies import get_db, get_current_user

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


def can_view_user(user_id: int, current_user: models.User, db: Session) -> bool:
    """Users may see themselves, their friends, and people with a pending request between them."""
    if user_id == current_user.id:
        return True

    friendship = db.query(models.Friendship).filter(
        models.Friendship.user_one_id == min(user_id, current_user.id),
        models.Friendship.user_two_id == max(user_id, current_user.id),
    ).first()
    if friendship:
        return True

    pending_request = db.query(models.FriendRequest).filter(
        models.FriendRequest.status == "pending",
        ((models.FriendRequest.sender_id == user_id) &
         (models.FriendRequest.receiver_id == current_user.id)) |
        ((models.FriendRequest.sender_id == current_user.id) &
         (models.FriendRequest.receiver_id == user_id)),
    ).first()
    return pending_request is not None


@router.get("/{user_id}", response_model=schemas.UserResponse)
def get_user(user_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    # Same response either way, so IDs can't be probed
    if not user or not can_view_user(user_id, current_user, db):
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/{user_id}/friends", response_model=list[schemas.UserResponse])
def get_friends(user_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only view your own friends")

    friendships = db.query(models.Friendship).filter(
        (models.Friendship.user_one_id == user_id) |
        (models.Friendship.user_two_id == user_id)
    ).all()

    friend_ids = [
        f.user_two_id if f.user_one_id == user_id else f.user_one_id
        for f in friendships
    ]

    friends = db.query(models.User).filter(models.User.id.in_(friend_ids)).all()
    return friends