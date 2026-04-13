from collections.abc import Iterator
from datetime import datetime

from sqlalchemy import DateTime, create_engine, func
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from app.config import settings


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )


_connect_args: dict = {}
if settings.database_url.startswith("sqlite"):
    _connect_args["check_same_thread"] = False

engine = create_engine(settings.database_url, connect_args=_connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all tables and run lightweight in-place migrations."""
    from sqlalchemy import inspect, text

    from app import models  # noqa: F401  ensure model classes are registered

    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    if "event" in inspector.get_table_names():
        cols = {c["name"] for c in inspector.get_columns("event")}
        if "deleted_at" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE event ADD COLUMN deleted_at DATETIME"))
        if "topics" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE event ADD COLUMN topics TEXT DEFAULT '[]'"))

    # Learning: make event_id nullable and add initiative_id
    if "learning" in inspector.get_table_names():
        lcols = {c["name"] for c in inspector.get_columns("learning")}
        if "initiative_id" not in lcols:
            with engine.begin() as conn:
                conn.execute(text(
                    "ALTER TABLE learning ADD COLUMN initiative_id INTEGER"
                    " REFERENCES initiative(id) ON DELETE CASCADE"
                ))

        # One-time copy of legacy single-debrief fields into the new Learning table.
        if {"debrief_title", "debrief_body", "debrief_submitted_at"} <= cols:
            with engine.begin() as conn:
                migrated = conn.execute(text(
                    "SELECT COUNT(*) FROM event WHERE debrief_submitted_at IS NOT NULL"
                )).scalar() or 0
                already = conn.execute(text("SELECT COUNT(*) FROM learning")).scalar() or 0
                if migrated > 0 and already == 0:
                    conn.execute(text("""
                        INSERT INTO learning (event_id, person_id, title, body, submitted_at, created_at, updated_at)
                        SELECT id, person_id, debrief_title, debrief_body,
                               debrief_submitted_at, debrief_submitted_at, debrief_submitted_at
                        FROM event
                        WHERE debrief_submitted_at IS NOT NULL
                          AND debrief_title IS NOT NULL
                          AND debrief_body IS NOT NULL
                    """))
