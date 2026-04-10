from datetime import datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Event, EventStatus, Learning


def test_overview_payload_shape(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    # One upcoming event for Alice
    upcoming = Event(
        person_id=seeded["alice_id"],
        track_id=seeded["track_ai_id"],
        title="Next week conf",
        starts_at=datetime.utcnow() + timedelta(days=7),
        ends_at=datetime.utcnow() + timedelta(days=7, hours=3),
        status=EventStatus.PLANNED,
    )
    # One past event for Alice with a learning (goal met)
    past = Event(
        person_id=seeded["alice_id"],
        track_id=seeded["track_ai_id"],
        title="Past conf",
        starts_at=datetime.utcnow() - timedelta(days=7),
        ends_at=datetime.utcnow() - timedelta(days=7, hours=-3),
        status=EventStatus.ATTENDED,
    )
    db_session.add_all([upcoming, past])
    db_session.commit()
    db_session.add(
        Learning(
            event_id=past.id,
            person_id=seeded["alice_id"],
            title="Key learning",
            body="Lots learned.",
        )
    )
    db_session.commit()

    r = authed_client.get("/api/overview")
    assert r.status_code == 200
    data = r.json()

    assert data["me"] is None
    assert data["team_size"] == 2
    assert data["goal_met_count"] == 1
    assert data["goal_met_pct"] == 50
    assert data["total_events"] == 2
    assert data["debriefed_events"] == 1
    assert len(data["upcoming_events"]) == 1
    assert data["upcoming_events"][0]["title"] == "Next week conf"
    assert len(data["recent_debriefs"]) == 1
    assert data["recent_debriefs"][0]["learnings"][0]["title"] == "Key learning"
    assert len(data["tracks_with_counts"]) == 2
    assert len(data["person_progress"]) == 2


def test_overview_without_cookie(client: TestClient, seeded: dict):
    r = client.get("/api/overview")
    assert r.status_code == 200
    data = r.json()
    assert data["me"] is None
