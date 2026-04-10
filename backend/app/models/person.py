from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base, TimestampMixin


class Person(Base, TimestampMixin):
    __tablename__ = "person"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(160), nullable=True)
    avatar_color: Mapped[str] = mapped_column(String(9), nullable=False, default="#6366f1")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    events: Mapped[list["Event"]] = relationship(  # noqa: F821
        back_populates="person", cascade="all, delete-orphan"
    )
