import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

import models
from dependencies import get_db, get_current_user

router = APIRouter(tags=["Banners"])

# The frontend shrinks images before uploading, so real uploads are far smaller.
MAX_BANNER_BYTES = 1_000_000


def detect_image_type(data: bytes) -> str | None:
    """Trust the file's own signature, not the Content-Type the client claims."""
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def get_own_event(
    event_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> models.Event:
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.creator_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only change the banner of your own events")
    return event


async def read_image(request: Request) -> bytes:
    data = bytearray()
    async for chunk in request.stream():
        data += chunk
        if len(data) > MAX_BANNER_BYTES:
            raise HTTPException(status_code=413, detail="Image is too large (1 MB maximum)")
    return bytes(data)


@router.put("/events/{event_id}/banner")
def upload_banner(
    event: models.Event = Depends(get_own_event),
    data: bytes = Depends(read_image),
    db: Session = Depends(get_db),
):
    """Send the raw image as the request body. Replaces any earlier banner."""
    content_type = detect_image_type(data)
    if not content_type:
        raise HTTPException(status_code=400, detail="Banner must be a JPEG, PNG or WebP image")

    banner = models.EventBanner(id=uuid.uuid4().hex, content_type=content_type, data=data)
    event.banners = [banner]
    event.banner_id = banner.id
    db.commit()
    return {"banner_id": event.banner_id}


@router.delete("/events/{event_id}/banner", status_code=204)
def remove_banner(event: models.Event = Depends(get_own_event), db: Session = Depends(get_db)):
    event.banners = []
    event.banner_id = None
    db.commit()


@router.get("/banners/{banner_id}")
def get_banner(banner_id: str, db: Session = Depends(get_db)):
    """No login here, because <img> tags cannot send a token. The random id is the secret."""
    banner = db.query(models.EventBanner).filter(models.EventBanner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    return Response(
        content=banner.data,
        media_type=banner.content_type,
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
        },
    )
