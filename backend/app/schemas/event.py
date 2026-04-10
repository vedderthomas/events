from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.event import EventStatus
from app.schemas.learning import LearningInEvent
from app.schemas.person import PersonOut
from app.schemas.track import TrackOut


class EventBase(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    description: str | None = None
    topics: list[str] = Field(default_factory=list)
    starts_at: datetime
    ends_at: datetime | None = None
    location: str | None = None
    url: str | None = None
    track_id: int | None = None


class EventCreate(EventBase):
    person_id: int | None = None  # defaults to current person


class EventUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    topics: list[str] | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    location: str | None = None
    url: str | None = None
    track_id: int | None = None
    person_id: int | None = None
    status: EventStatus | None = None


class EventOut(EventBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    person_id: int | None = None
    status: EventStatus
    person: PersonOut | None = None
    track: TrackOut | None = None
    learnings: list[LearningInEvent] = []
    has_learnings: bool = False
    deleted_at: datetime | None = None
