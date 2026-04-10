"""Backend test fixtures.

Each test gets a fresh in-memory SQLite with all tables created, and a
FastAPI TestClient whose `get_db` dependency is wired to that database.
"""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.models import Person, Track  # noqa: F401 — register metadata


@pytest.fixture()
def db_session() -> Iterator[Session]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    session = TestingSession()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Iterator[TestClient]:
    def _get_db() -> Iterator[Session]:
        yield db_session

    app.dependency_overrides[get_db] = _get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture()
def seeded(db_session: Session) -> dict:
    """Seed a minimal but meaningful set of base data."""
    alice = Person(name="Alice", avatar_color="#6366f1", is_active=True)
    bob = Person(name="Bob", avatar_color="#14b8a6", is_active=True)
    track_ai = Track(
        name="AI & Data",
        slug="ai-data",
        color="#6366f1",
        sort_order=0,
        keywords=["AI", "machine learning", "data"],
    )
    track_ux = Track(
        name="Dienstverlening",
        slug="dienstverlening",
        color="#14b8a6",
        sort_order=1,
        keywords=["UX", "B1", "toegankelijkheid"],
    )
    db_session.add_all([alice, bob, track_ai, track_ux])
    db_session.commit()
    return {
        "alice_id": alice.id,
        "bob_id": bob.id,
        "track_ai_id": track_ai.id,
        "track_ux_id": track_ux.id,
    }


@pytest.fixture()
def authed_client(client: TestClient, seeded: dict) -> TestClient:
    """Backwards-compat alias — there is no auth anymore, but tests still use this name."""
    return client
