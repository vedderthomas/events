from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Track
from app.schemas.track import TrackCreate, TrackOut, TrackUpdate

router = APIRouter(prefix="/api/tracks", tags=["tracks"])


@router.get("", response_model=list[TrackOut])
def list_tracks(db: Session = Depends(get_db)):
    return db.scalars(select(Track).order_by(Track.sort_order, Track.name)).all()


@router.post("", response_model=TrackOut, status_code=201)
def create_track(body: TrackCreate, db: Session = Depends(get_db)):
    t = Track(**body.model_dump())
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


@router.patch("/{track_id}", response_model=TrackOut)
def update_track(track_id: int, body: TrackUpdate, db: Session = Depends(get_db)):
    t = db.get(Track, track_id)
    if t is None:
        raise HTTPException(404, "Track niet gevonden")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(t, k, v)
    db.commit()
    db.refresh(t)
    return t


@router.delete("/{track_id}", status_code=204)
def delete_track(track_id: int, db: Session = Depends(get_db)):
    t = db.get(Track, track_id)
    if t is None:
        raise HTTPException(404, "Track niet gevonden")
    db.delete(t)
    db.commit()
