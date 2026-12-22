from backend.database import engine

from backend.models.project import Base, Project
from backend.models.clarification_db import ProjectClarification
from backend.models.architecture_generation import ArchitectureGeneration


def create_tables():

    Base.metadata.create_all(bind=engine)

    print("Database tables created successfully!")


if __name__ == "__main__":
    create_tables()