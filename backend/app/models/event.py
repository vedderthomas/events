import enum
from datetime import datetime

from sqlalchemy import JSON, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base, TimestampMixin


class EventStatus(str, enum.Enum):
    PLANNED = "planned"
    ATTENDED = "attended"
    CANCELLED = "cancelled"


class Event(Base, TimestampMixin):
    __tablename__ = "event"
    __table_args__ = (Index("ix_event_person_starts", "person_id", "starts_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    person_id: Mapped[int | None] = mapped_column(
        ForeignKey("person.id", ondelete="SET NULL"), nullable=True, index=True
    )
    track_id: Mapped[int | None] = mapped_column(
        ForeignKey("track.id", ondelete="SET NULL"), nullable=True
    )

    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    topics: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    starts_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    location: Mapped[str | None] = mapped_column(String(200), nullable=True)
    url: Mapped[str | None] = mapped_column(String(800), nullable=True)

    status: Mapped[EventStatus] = mapped_column(
        SAEnum(EventStatus, native_enum=False, length=10),
        default=EventStatus.PLANNED,
        nullable=False,
    )

    # Debrief — filled after attending
    debrief_title: Mapped[str | None] = mapped_column(String(300), nullable=True)
    debrief_body: Mapped[str | None] = mapped_column(Text, nullable=True)
    debrief_submitted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # Soft-delete — null = active, set = in trash
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, index=True)

    person: Mapped["Person | None"] = relationship(back_populates="events")  # noqa: F821
    track: Mapped["Track | None"] = relationship()  # noqa: F821
    learnings: Mapped[list["Learning"]] = relationship(  # noqa: F821
        back_populates="event",
        cascade="all, delete-orphan",
        order_by="Learning.submitted_at.desc()",
    )

    @property
    def has_learnings(self) -> bool:
        return len(self.learnings) > 0
