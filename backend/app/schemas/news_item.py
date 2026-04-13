from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.track import TrackOut


class NewsItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    summary: str | None = None
    source_url: str
    source_name: str
    image_url: str | None = None
    published_at: datetime | None = None
    track_id: int | None = None
    track: TrackOut | None = None
    fetched_at: datetime
