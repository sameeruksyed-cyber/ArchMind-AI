from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    DateTime
)

from sqlalchemy.orm import declarative_base


Base = declarative_base()


class Project(Base):

    __tablename__ = "projects"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    session_id = Column(
        String(64),
        nullable=True,
        index=True
    )

    project_name = Column(
        String(100),
        nullable=False
    )

    industry = Column(
        String(100),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    expected_users = Column(
        Integer,
        nullable=False
    )

    cloud_provider = Column(
        String(50),
        nullable=False
    )

    budget = Column(
        Float,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )