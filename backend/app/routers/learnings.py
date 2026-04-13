from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db import get_db
from app.models import Event, Learning
from app.models.initiative import Initiative
from app.schemas.learning import LearningCreate, LearningOut, LearningUpdate

router = APIRouter(prefix="/api", tags=["learnings"])


@router.get("/learnings", response_model=list[LearningOut])
def list_learnings(
    db: Session = Depends(get_db),
    limit: int = 100,
    source: str | None = None,
):
    stmt = (
        select(Learning)
        .options(
            joinedload(Learning.person),
            joinedload(Learning.event),
            joinedload(Learning.initiative),
        )
        .order_by(Learning.submitted_at.desc())
        .limit(limit)
    )
    if source == "event":
        stmt = stmt.where(Learning.event_id.is_not(None))
    elif source == "initiative":
        stmt = stmt.where(Learning.initiative_id.is_not(None))
    return list(db.scalars(stmt).unique().all())


@router.post("/events/{event_id}/learnings", response_model=LearningOut, status_code=201)
def add_learning(event_id: int, body: LearningCreate, db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(404, "Event niet gevonden")
    learning = Learning(
        event_id=event_id,
        person_id=body.person_id,
        title=body.title.strip(),
        body=body.body.strip(),
    )
    db.add(learning)
    db.commit()
    db.refresh(learning)
    return learning


@router.patch("/learnings/{learning_id}", response_model=LearningOut)
def update_learning(learning_id: int, body: LearningUpdate, db: Session = Depends(get_db)):
    learning = db.get(Learning, learning_id)
    if learning is None:
        raise HTTPException(404, "Learning niet gevonden")
    data = body.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(learning, key, value)
    db.commit()
    db.refresh(learning)
    return learning


@router.delete("/learnings/{learning_id}", status_code=204)
def delete_learning(learning_id: int, db: Session = Depends(get_db)):
    learning = db.get(Learning, learning_id)
    if learning is None:
        raise HTTPException(404, "Learning niet gevonden")
    db.delete(learning)
    db.commit()
