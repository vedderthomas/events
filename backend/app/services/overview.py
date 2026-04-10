from datetime import datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import Event, EventStatus, Learning, Person, Track
from app.schemas.event import EventOut
from app.schemas.overview import OverviewOut, PersonProgress, TrackCount
from app.schemas.person import PersonOut


def build_overview(db: Session) -> OverviewOut:
    """Stats over a rolling 12-month window. The `year` field on the response is
    the current calendar year (for display), but counts include events from the
    past 12 months as well as upcoming events — so the dashboard is meaningful
    year-round, not empty in January and full in December.
    """
    now = datetime.utcnow()
    year = now.year
    rolling_start = now - timedelta(days=365)

    not_deleted = Event.deleted_at.is_(None)
    year_filter = (Event.starts_at >= rolling_start) & not_deleted

    total_events = db.scalar(select(func.count(Event.id)).where(year_filter)) or 0
    attended_events = (
        db.scalar(
            select(func.count(Event.id)).where(
                year_filter, Event.status == EventStatus.ATTENDED
            )
        )
        or 0
    )
    debriefed_events = (
        db.scalar(
            select(func.count(func.distinct(Event.id)))
            .join(Learning, Learning.event_id == Event.id)
            .where(year_filter)
        )
        or 0
    )

    # Upcoming events for the whole team (next 6)
    upcoming = list(
        db.scalars(
            select(Event)
            .options(joinedload(Event.person), joinedload(Event.track))
            .where(not_deleted)
            .where(Event.starts_at >= now)
            .where(Event.status != EventStatus.CANCELLED)
            .order_by(Event.starts_at.asc())
            .limit(8)
        ).all()
    )

    # Recent debriefs (last 6 events that have at least one learning)
    recent_debriefs = list(
        db.scalars(
            select(Event)
            .options(
                joinedload(Event.person),
                joinedload(Event.track),
                joinedload(Event.learnings).joinedload(Learning.person),
            )
            .where(not_deleted)
            .where(Event.learnings.any())
            .order_by(Event.starts_at.desc())
            .limit(6)
        ).unique().all()
    )

    # Per-track counts
    tracks = list(db.scalars(select(Track).order_by(Track.sort_order, Track.name)).all())
    track_event_counts = dict(
        db.execute(
            select(Event.track_id, func.count(Event.id))
            .where(year_filter)
            .group_by(Event.track_id)
        ).all()
    )
    track_debrief_counts = dict(
        db.execute(
            select(Event.track_id, func.count(func.distinct(Event.id)))
            .join(Learning, Learning.event_id == Event.id)
            .where(year_filter)
            .group_by(Event.track_id)
        ).all()
    )
    tracks_out: list[TrackCount] = []
    for t in tracks:
        tc = TrackCount.model_validate(t)
        tc.event_count = track_event_counts.get(t.id, 0)
        tc.debriefed_count = track_debrief_counts.get(t.id, 0)
        tracks_out.append(tc)

    # Per-person progress
    people = list(
        db.scalars(select(Person).where(Person.is_active.is_(True)).order_by(Person.name)).all()
    )
    per_person_total = dict(
        db.execute(
            select(Event.person_id, func.count(Event.id))
            .where(year_filter)
            .group_by(Event.person_id)
        ).all()
    )
    per_person_attended = dict(
        db.execute(
            select(Event.person_id, func.count(Event.id))
            .where(year_filter, Event.status == EventStatus.ATTENDED)
            .group_by(Event.person_id)
        ).all()
    )
    per_person_debriefed = dict(
        db.execute(
            select(Event.person_id, func.count(func.distinct(Event.id)))
            .join(Learning, Learning.event_id == Event.id)
            .where(year_filter)
            .group_by(Event.person_id)
        ).all()
    )

    progress: list[PersonProgress] = []
    goal_met_count = 0
    for p in people:
        total = per_person_total.get(p.id, 0)
        attended = per_person_attended.get(p.id, 0)
        debriefed = per_person_debriefed.get(p.id, 0)
        goal_met = debriefed >= 1
        if goal_met:
            goal_met_count += 1
        progress.append(
            PersonProgress(
                person=PersonOut.model_validate(p),
                total_events=total,
                attended_events=attended,
                debriefed_events=debriefed,
                goal_met=goal_met,
            )
        )

    team_size = len(people)
    goal_pct = round(100 * goal_met_count / team_size) if team_size else 0

    return OverviewOut(
        me=None,
        year=year,
        team_size=team_size,
        goal_met_count=goal_met_count,
        goal_met_pct=goal_pct,
        total_events=total_events,
        attended_events=attended_events,
        debriefed_events=debriefed_events,
        upcoming_events=[EventOut.model_validate(e) for e in upcoming],
        recent_debriefs=[EventOut.model_validate(e) for e in recent_debriefs],
        tracks_with_counts=tracks_out,
        person_progress=progress,
    )
