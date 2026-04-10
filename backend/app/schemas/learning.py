from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.person import PersonOut


class LearningBase(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    body: str = Field(min_length=1)


class LearningCreate(LearningBase):
    person_id: int | None = None


class LearningUpdate(BaseModel):
    title: str | None = None
    body: str | None = None
    person_id: int | None = None


class LearningOut(LearningBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_id: int
    person_id: int | None = None
    submitted_at: datetime
    person: PersonOut | None = None


class LearningInEvent(LearningBase):
    """Slim version embedded inside EventOut — no event nesting."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    person_id: int | None = None
    submitted_at: datetime
    person: PersonOut | None = None
