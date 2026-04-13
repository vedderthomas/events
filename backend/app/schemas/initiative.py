from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.initiative import InitiativeStatus
from app.schemas.learning import LearningInEvent
from app.schemas.person import PersonOut
from app.schemas.track import TrackOut


class InitiativeBase(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    description: str | None = None
    track_id: int | None = None
    person_id: int | None = None
    started_at: date | None = None
    ended_at: date | None = None


class InitiativeCreate(InitiativeBase):
    pass


class InitiativeUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    track_id: int | None = None
    person_id: int | None = None
    status: InitiativeStatus | None = None
    started_at: date | None = None
    ended_at: date | None = None


class InitiativeOut(InitiativeBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: InitiativeStatus
    person: PersonOut | None = None
    track: TrackOut | None = None
    learnings: list[LearningInEvent] = []
    has_learnings: bool = False
    deleted_at: datetime | None = None
