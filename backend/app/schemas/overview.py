from pydantic import BaseModel

from app.schemas.event import EventOut
from app.schemas.person import PersonOut
from app.schemas.track import TrackOut


class PersonProgress(BaseModel):
    person: PersonOut
    total_events: int = 0
    attended_events: int = 0
    debriefed_events: int = 0
    goal_met: bool = False


class TrackCount(TrackOut):
    event_count: int = 0
    debriefed_count: int = 0


class OverviewOut(BaseModel):
    me: PersonOut | None = None
    year: int
    team_size: int = 0
    goal_met_count: int = 0
    goal_met_pct: int = 0
    total_events: int = 0
    attended_events: int = 0
    debriefed_events: int = 0
    upcoming_events: list[EventOut] = []
    recent_debriefs: list[EventOut] = []
    tracks_with_counts: list[TrackCount] = []
    person_progress: list[PersonProgress] = []
