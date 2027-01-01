"""
Alembic migration environment for ArchMind AI.

Uses the existing SQLAlchemy engine and model metadata.
Database credentials are loaded through backend.database.
"""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import pool

from backend.database import engine
from backend.models.project import Base

# Import models so SQLAlchemy registers their tables.
from backend.models.project import Project
from backend.models.clarification_db import ProjectClarification
from backend.models.architecture_generation import ArchitectureGeneration


config = context.config

# Configure logging using alembic.ini.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# SQLAlchemy metadata used for migration comparisons.
target_metadata = Base.metadata


def run_migrations_offline():
    """
    Offline migrations are intentionally disabled.

    ArchMind AI uses a configured SQLAlchemy engine
    with SSL-enabled Neon PostgreSQL connectivity.
    """
    raise RuntimeError(
        "Offline migrations are not supported. "
        "Run Alembic with a database connection."
    )


def run_migrations_online():
    """
    Run migrations using the application's existing engine.
    """

    with engine.connect() as connection:

        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()