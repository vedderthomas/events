from pydantic import BaseModel, ConfigDict, Field


class TrackBase(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    slug: str = Field(min_length=1, max_length=80)
    description: str | None = None
    color: str = "#6366f1"
    sort_order: int = 0
    keywords: list[str] = Field(default_factory=list)


class TrackCreate(TrackBase):
    pass


class TrackUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    description: str | None = None
    color: str | None = None
    sort_order: int | None = None
    keywords: list[str] | None = None


class TrackOut(TrackBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
