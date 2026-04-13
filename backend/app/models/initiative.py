import enum
from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base, TimestampMixin


class InitiativeStatus(str, enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PAUSED = "paused"


class Initiative(Base, TimestampMixin):
    __tablename__ = "initiative"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    track_id: Mapped[int | None] = mapped_column(
        ForeignKey("track.id", ondelete="SET NULL"), nullable=True
    )
    person_id: Mapped[int | None] = mapped_column(
        ForeignKey("person.id", ondelete="SET NULL"), nullable=True
    )
    status: Mapped[InitiativeStatus] = mapped_column(
        Enum(InitiativeStatus), default=InitiativeStatus.ACTIVE, nullable=False
    )
    started_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    ended_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    person: Mapped["Person | None"] = relationship()  # noqa: F821
    track: Mapped["Track | None"] = relationship()  # noqa: F821
    learnings: Mapped[list["Learning"]] = relationship(  # noqa: F821
        back_populates="initiative", cascade="all, delete-orphan"
    )

    @property
    def has_learnings(self) -> bool:
        return len(self.learnings) > 0
