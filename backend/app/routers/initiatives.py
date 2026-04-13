from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db import get_db
from app.models.initiative import Initiative, InitiativeStatus
from app.models.learning import Learning
from app.schemas.initiative import InitiativeCreate, InitiativeOut, InitiativeUpdate
from app.schemas.learning import LearningCreate, LearningOut

router = APIRouter(prefix="/api/initiatives", tags=["initiatives"])


@router.get("", response_model=list[InitiativeOut])
def list_initiatives(
    db: Session = Depends(get_db),
    track_id: int | None = None,
    status: InitiativeStatus | None = None,
    deleted: bool = False,
):
    stmt = (
        select(Initiative)
        .options(
            joinedload(Initiative.person),
            joinedload(Initiative.track),
            joinedload(Initiative.learnings).joinedload(Learning.person),
        )
    )
    if deleted:
        stmt = stmt.where(Initiative.deleted_at.is_not(None))
    else:
        stmt = stmt.where(Initiative.deleted_at.is_(None))
    if track_id is not None:
        stmt = stmt.where(Initiative.track_id == track_id)
    if status is not None:
        stmt = stmt.where(Initiative.status == status)
    stmt = stmt.order_by(Initiative.created_at.desc())
    return list(db.scalars(stmt).unique().all())


@router.get("/{initiative_id}", response_model=InitiativeOut)
def get_initiative(initiative_id: int, db: Session = Depends(get_db)):
    i = db.scalar(
        select(Initiative)
        .options(
            joinedload(Initiative.person),
            joinedload(Initiative.track),
            joinedload(Initiative.learnings).joinedload(Learning.person),
        )
        .where(Initiative.id == initiative_id)
    )
    if i is None:
        raise HTTPException(404, "Initiatief niet gevonden")
    return i


@router.post("", response_model=InitiativeOut, status_code=201)
def create_initiative(body: InitiativeCreate, db: Session = Depends(get_db)):
    i = Initiative(**body.model_dump())
    db.add(i)
    db.commit()
    db.refresh(i)
    return i


@router.patch("/{initiative_id}", response_model=InitiativeOut)
def update_initiative(initiative_id: int, body: InitiativeUpdate, db: Session = Depends(get_db)):
    i = db.get(Initiative, initiative_id)
    if i is None:
        raise HTTPException(404, "Initiatief niet gevonden")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(i, k, v)
    db.commit()
    db.refresh(i)
    return i


@router.delete("/{initiative_id}", status_code=204)
def delete_initiative(initiative_id: int, db: Session = Depends(get_db)):
    i = db.get(Initiative, initiative_id)
    if i is None:
        raise HTTPException(404, "Initiatief niet gevonden")
    i.deleted_at = datetime.utcnow()
    db.commit()


@router.post("/{initiative_id}/restore", response_model=InitiativeOut)
def restore_initiative(initiative_id: int, db: Session = Depends(get_db)):
    i = db.get(Initiative, initiative_id)
    if i is None:
        raise HTTPException(404, "Initiatief niet gevonden")
    i.deleted_at = None
    db.commit()
    db.refresh(i)
    return i


@router.post("/{initiative_id}/learnings", response_model=LearningOut, status_code=201)
def add_learning(initiative_id: int, body: LearningCreate, db: Session = Depends(get_db)):
    i = db.get(Initiative, initiative_id)
    if i is None:
        raise HTTPException(404, "Initiatief niet gevonden")
    learning = Learning(
        initiative_id=initiative_id,
        person_id=body.person_id,
        title=body.title.strip(),
        body=body.body.strip(),
    )
    db.add(learning)
    db.commit()
    db.refresh(learning)
    return learning
