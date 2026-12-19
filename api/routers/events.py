from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

import models
import schemas
from dependencies import get_db, get_current_user

router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


def is_event_visible(event: models.Event, current_user: models.User, db: Session) -> bool:
    if event.creator_user_id == current_user.id:
        return True

    if event.visibility == "public":
        return True

    if event.visibility == "invite_only":
        accepted_invite = db.query(models.EventInvite).filter(
            models.EventInvite.event_id == event.id,
            models.EventInvite.user_id == current_user.id,
            models.EventInvite.status == "accepted",
        ).first()
        return accepted_invite is not None

    if event.visibility == "private":
        # Friends may see private events
        friendship = db.query(models.Friendship).filter(
            ((models.Friendship.user_one_id == event.creator_user_id) &
             (models.Friendship.user_two_id == current_user.id)) |
            ((models.Friendship.user_one_id == current_user.id) &
             (models.Friendship.user_two_id == event.creator_user_id))
        ).first()
        if friendship:
            return True

        # Accepted invite also allows access
        accepted_invite = db.query(models.EventInvite).filter(
            models.EventInvite.event_id == event.id,
            models.EventInvite.user_id == current_user.id,
            models.EventInvite.status == "accepted",
        ).first()
        return accepted_invite is not None

    return False


def with_attendance(events: list[models.Event], current_user: models.User, db: Session) -> list[models.Event]:
    """Fill in attending_count and is_attending, which are not database columns."""
    attending = db.query(models.EventAttendance).filter(
        models.EventAttendance.event_id.in_([event.id for event in events]),
        models.EventAttendance.status == "attending",
    )
    counts = dict(
        attending.with_entities(models.EventAttendance.event_id, func.count())
        .group_by(models.EventAttendance.event_id)
        .all()
    )
    mine = {
        row.event_id
        for row in attending.filter(models.EventAttendance.user_id == current_user.id)
        .with_entities(models.EventAttendance.event_id)
    }
    for event in events:
        event.attending_count = counts.get(event.id, 0)
        event.is_attending = event.id in mine
    return events


@router.post("/", response_model=schemas.EventResponse)
def create_event(event: schemas.EventCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if event.visibility == "friends":
        raise HTTPException(status_code=400, detail="Visibility 'friends' is no longer supported")

    db_event = models.Event(
        creator_user_id=current_user.id,
        title=event.title,
        description=event.description,
        visibility=event.visibility,
        category=event.category,
        start_time=event.start_time,
        end_time=event.end_time,
        capacity=event.capacity,
        location_name=event.location_name,
        latitude=event.latitude,
        longitude=event.longitude,
    )

    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

@router.post("/{event_id}/invite/{friend_id}")
def invite_friend_to_event(
    event_id: int,
    friend_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.creator_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only invite users to your own events")

    if event.visibility != "invite_only":
        raise HTTPException(status_code=400, detail="Only invite-only events can have invites")

    friend = db.query(models.User).filter(models.User.id == friend_id).first()
    if not friend:
        raise HTTPException(status_code=404, detail="Friend not found")

    friendship = db.query(models.Friendship).filter(
        ((models.Friendship.user_one_id == current_user.id) &
         (models.Friendship.user_two_id == friend_id)) |
        ((models.Friendship.user_one_id == friend_id) &
         (models.Friendship.user_two_id == current_user.id))
    ).first()

    if not friendship:
        raise HTTPException(status_code=403, detail="You can only invite your friends")

    existing_invite = db.query(models.EventInvite).filter(
        models.EventInvite.event_id == event_id,
        models.EventInvite.user_id == friend_id,
    ).first()

    if existing_invite:
        raise HTTPException(status_code=400, detail="Friend already invited")

    invite = models.EventInvite(
        event_id=event_id,
        user_id=friend_id,
        status="pending"
    )

    db.add(invite)
    db.commit()
    db.refresh(invite)

    return {"message": "Friend invited successfully"}

@router.get("/", response_model=list[schemas.EventResponse])
def get_events(
    creator_user_id: int | None = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(models.Event)
    if creator_user_id is not None:
        query = query.filter(models.Event.creator_user_id == creator_user_id)
    events = query.all()
    visible_events = [event for event in events if is_event_visible(event, current_user, db)]
    return with_attendance(visible_events, current_user, db)


@router.get("/attending", response_model=list[schemas.EventResponse])
def get_attending_events(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Events the current user said they're going to, past and upcoming."""
    events = (
        db.query(models.Event)
        .join(models.EventAttendance)
        .filter(
            models.EventAttendance.user_id == current_user.id,
            models.EventAttendance.status == "attending",
        )
        .order_by(models.Event.start_time.desc())
        .all()
    )
    visible_events = [event for event in events if is_event_visible(event, current_user, db)]
    return with_attendance(visible_events, current_user, db)


@router.get("/{event_id}", response_model=schemas.EventResponse)
def get_event(event_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if not is_event_visible(event, current_user, db):
        raise HTTPException(status_code=403, detail="Not authorized to view this event")

    return with_attendance([event], current_user, db)[0]


@router.post("/{event_id}/rsvp", response_model=schemas.EventResponse)
def rsvp(event_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Lock the event so two people can't both take the last spot
    event = db.query(models.Event).filter(models.Event.id == event_id).with_for_update().first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if not is_event_visible(event, current_user, db):
        raise HTTPException(status_code=403, detail="Not authorized to view this event")

    attendance = db.query(models.EventAttendance).filter(
        models.EventAttendance.event_id == event_id,
        models.EventAttendance.user_id == current_user.id,
    ).first()

    if not attendance or attendance.status != "attending":
        going = db.query(models.EventAttendance).filter(
            models.EventAttendance.event_id == event_id,
            models.EventAttendance.status == "attending",
        ).count()
        if event.capacity is not None and going >= event.capacity:
            raise HTTPException(status_code=400, detail="This event is full")

        if attendance:
            attendance.status = "attending"
        else:
            db.add(models.EventAttendance(event_id=event_id, user_id=current_user.id, status="attending"))

    db.commit()
    return with_attendance([event], current_user, db)[0]


@router.delete("/{event_id}/rsvp", status_code=204)
def cancel_rsvp(event_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(models.EventAttendance).filter(
        models.EventAttendance.event_id == event_id,
        models.EventAttendance.user_id == current_user.id,
    ).delete()
    db.commit()

@router.delete("/{event_id}", status_code=204)
def delete_event(event_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.creator_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this event")
    db.delete(event)
    db.commit()
    