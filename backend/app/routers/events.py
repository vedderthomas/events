from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db import get_db
from app.models import Event, EventStatus, Learning
from app.schemas.event import EventCreate, EventOut, EventUpdate

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("", response_model=list[EventOut])
def list_events(
    db: Session = Depends(get_db),
    person_id: str | None = None,  # numeric id
    track_id: int | None = None,
    status: EventStatus | None = None,
    has_learnings: bool | None = None,
    deleted: bool = False,  # set true to view the trash bin
    from_: datetime | None = Query(default=None, alias="from"),
    to: datetime | None = None,
    sort: str = "starts_at_asc",
):
    stmt = (
        select(Event)
        .options(
            joinedload(Event.person),
            joinedload(Event.track),
            joinedload(Event.learnings).joinedload(Learning.person),
        )
    )

    if deleted:
        stmt = stmt.where(Event.deleted_at.is_not(None))
    else:
        stmt = stmt.where(Event.deleted_at.is_(None))

    if person_id is not None and person_id.isdigit():
        stmt = stmt.where(Event.person_id == int(person_id))
    if track_id is not None:
        stmt = stmt.where(Event.track_id == track_id)
    if status is not None:
        stmt = stmt.where(Event.status == status)
    if has_learnings is True:
        stmt = stmt.where(Event.learnings.any())
    elif has_learnings is False:
        stmt = stmt.where(~Event.learnings.any())
    if from_:
        stmt = stmt.where(Event.starts_at >= from_)
    if to:
        stmt = stmt.where(Event.starts_at <= to)

    if sort == "starts_at_desc":
        stmt = stmt.order_by(Event.starts_at.desc())
    elif sort == "deleted_desc":
        stmt = stmt.order_by(Event.deleted_at.desc())
    else:
        stmt = stmt.order_by(Event.starts_at.asc())

    return list(db.scalars(stmt).unique().all())


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db)):
    e = db.scalar(
        select(Event)
        .options(
            joinedload(Event.person),
            joinedload(Event.track),
            joinedload(Event.learnings).joinedload(Learning.person),
        )
        .where(Event.id == event_id)
    )
    if e is None:
        raise HTTPException(404, "Event niet gevonden")
    return e


@router.post("", response_model=EventOut, status_code=201)
def create_event(body: EventCreate, db: Session = Depends(get_db)):
    payload = body.model_dump(exclude={"person_id"})
    status = (
        EventStatus.ATTENDED
        if payload["starts_at"] < datetime.utcnow()
        else EventStatus.PLANNED
    )
    e = Event(**payload, person_id=body.person_id, status=status)
    db.add(e)
    db.commit()
    db.refresh(e)
    return e


@router.patch("/{event_id}", response_model=EventOut)
def update_event(event_id: int, body: EventUpdate, db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if e is None:
        raise HTTPException(404, "Event niet gevonden")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(e, k, v)
    db.commit()
    db.refresh(e)
    return e


@router.post("/{event_id}/attend", response_model=EventOut)
def mark_attended(event_id: int, db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if e is None:
        raise HTTPException(404, "Event niet gevonden")
    e.status = EventStatus.ATTENDED
    db.commit()
    db.refresh(e)
    return e


@router.delete("/{event_id}", status_code=204)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    """Soft delete — sets deleted_at. Restorable via /restore."""
    e = db.get(Event, event_id)
    if e is None:
        raise HTTPException(404, "Event niet gevonden")
    e.deleted_at = datetime.utcnow()
    db.commit()


@router.post("/{event_id}/restore", response_model=EventOut)
def restore_event(event_id: int, db: Session = Depends(get_db)):
    """Restore a soft-deleted event."""
    e = db.get(Event, event_id)
    if e is None:
        raise HTTPException(404, "Event niet gevonden")
    e.deleted_at = None
    db.commit()
    db.refresh(e)
    return e
