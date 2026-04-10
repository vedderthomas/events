from datetime import datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Event, EventStatus


def test_create_event_with_explicit_person(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    r = authed_client.post(
        "/api/events",
        json={
            "title": "PyData AMS",
            "starts_at": (datetime.utcnow() + timedelta(days=10)).isoformat(),
            "track_id": seeded["track_ai_id"],
            "person_id": seeded["alice_id"],
        },
    )
    assert r.status_code == 201
    data = r.json()
    assert data["person_id"] == seeded["alice_id"]
    assert data["status"] == "planned"
    assert data["track"]["name"] == "AI & Data"


def test_create_event_without_person_is_allowed(
    authed_client: TestClient, seeded: dict
):
    r = authed_client.post(
        "/api/events",
        json={
            "title": "Unassigned event",
            "starts_at": (datetime.utcnow() + timedelta(days=5)).isoformat(),
            "track_id": seeded["track_ai_id"],
        },
    )
    assert r.status_code == 201
    data = r.json()
    assert data["person_id"] is None
    assert data["person"] is None


def test_assign_person_via_patch(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    # Create unassigned, then assign Alice via PATCH
    r = authed_client.post(
        "/api/events",
        json={
            "title": "Will be claimed",
            "starts_at": (datetime.utcnow() + timedelta(days=3)).isoformat(),
            "track_id": seeded["track_ai_id"],
        },
    )
    eid = r.json()["id"]

    r2 = authed_client.patch(
        f"/api/events/{eid}",
        json={"person_id": seeded["alice_id"]},
    )
    assert r2.status_code == 200
    assert r2.json()["person_id"] == seeded["alice_id"]
    assert r2.json()["person"]["name"] == "Alice"


def test_add_learning_to_event(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    e = Event(
        person_id=seeded["alice_id"],
        track_id=seeded["track_ai_id"],
        title="Past conf",
        starts_at=datetime.utcnow() - timedelta(days=5),
        status=EventStatus.ATTENDED,
    )
    db_session.add(e)
    db_session.commit()

    r = authed_client.post(
        f"/api/events/{e.id}/learnings",
        json={"title": "Key insight", "body": "Valuable take-away."},
    )
    assert r.status_code == 201
    data = r.json()
    assert data["title"] == "Key insight"
    assert data["event_id"] == e.id

    # Adding a second learning works too
    r2 = authed_client.post(
        f"/api/events/{e.id}/learnings",
        json={"title": "Second insight", "body": "Another."},
    )
    assert r2.status_code == 201

    # Both visible on the event
    detail = authed_client.get(f"/api/events/{e.id}").json()
    assert detail["has_learnings"] is True
    assert len(detail["learnings"]) == 2


def test_mark_attended_endpoint(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    e = Event(
        person_id=seeded["alice_id"],
        track_id=seeded["track_ai_id"],
        title="Later event",
        starts_at=datetime.utcnow() + timedelta(days=3),
        status=EventStatus.PLANNED,
    )
    db_session.add(e)
    db_session.commit()

    r = authed_client.post(f"/api/events/{e.id}/attend")
    assert r.status_code == 200
    assert r.json()["status"] == "attended"


def test_list_events_filter_by_person_id(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    db_session.add_all(
        [
            Event(
                person_id=seeded["alice_id"],
                title="Mine",
                starts_at=datetime.utcnow() + timedelta(days=1),
            ),
            Event(
                person_id=seeded["bob_id"],
                title="Bobs",
                starts_at=datetime.utcnow() + timedelta(days=1),
            ),
        ]
    )
    db_session.commit()

    r = authed_client.get(f"/api/events?person_id={seeded['alice_id']}")
    titles = [e["title"] for e in r.json()]
    assert titles == ["Mine"]


def test_soft_delete_and_restore(
    authed_client: TestClient, db_session: Session, seeded: dict
):
    e = Event(
        person_id=seeded["alice_id"],
        title="Will be deleted",
        starts_at=datetime.utcnow() + timedelta(days=1),
    )
    db_session.add(e)
    db_session.commit()
    eid = e.id

    # Delete (soft)
    r = authed_client.delete(f"/api/events/{eid}")
    assert r.status_code == 204

    # No longer in default list
    titles = [x["title"] for x in authed_client.get("/api/events").json()]
    assert "Will be deleted" not in titles

    # Visible in trash
    deleted = authed_client.get("/api/events?deleted=true").json()
    assert any(x["title"] == "Will be deleted" for x in deleted)

    # Restore
    r = authed_client.post(f"/api/events/{eid}/restore")
    assert r.status_code == 200
    assert r.json()["deleted_at"] is None

    titles_after = [x["title"] for x in authed_client.get("/api/events").json()]
    assert "Will be deleted" in titles_after
