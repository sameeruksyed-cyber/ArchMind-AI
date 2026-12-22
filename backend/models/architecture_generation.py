from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.dialects.postgresql import JSONB

from backend.models.project import Base


class ArchitectureGeneration(Base):

    __tablename__ = "architecture_generations"

    __table_args__ = (
        UniqueConstraint(
            "project_id",
            "version",
            name="uq_project_architecture_version"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False,
        index=True
    )

    version = Column(
        Integer,
        nullable=False
    )

    requirements_analysis = Column(
        JSONB,
        nullable=False
    )

    solution_architecture = Column(
        JSONB,
        nullable=True
    )

    architecture_review = Column(
        JSONB,
        nullable=True
    )

    deterministic_issues = Column(
        JSONB,
        nullable=False,
        default=list
    )

    validation_status = Column(
        String(50),
        nullable=False
    )

    final_review_status = Column(
        String(50),
        nullable=True
    )

    revision_count = Column(
        Integer,
        nullable=False,
        default=0
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )