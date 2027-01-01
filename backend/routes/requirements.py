from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.database import SessionLocal
from backend.models.requirements import ProjectRequirements
from backend.models.project import Project
from backend.security.session import get_or_create_session


router = APIRouter(
    prefix="/requirements",
    tags=["Requirements"]
)


# Database session dependency
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/", status_code=201)
def submit_requirements(
    requirements: ProjectRequirements,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session)
):

    new_project = Project(
        session_id=session_id,
        project_name=requirements.project_name,
        industry=requirements.industry,
        description=requirements.description,
        expected_users=requirements.expected_users,
        cloud_provider=requirements.cloud_provider,
        budget=requirements.budget
    )

    try:
        db.add(new_project)
        db.commit()
        db.refresh(new_project)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save project requirements"
        )

    return {
        "message": "Project requirements saved successfully",
        "project_id": new_project.id,
        "project_name": new_project.project_name,
        "status": "saved"
    }



@router.get("/")
def get_all_projects(
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session)
):

    projects = (
    db.query(Project)
    .filter(Project.session_id == session_id)
    .order_by(Project.id.desc())
    .all()
)

    return {
        "total_projects": len(projects),
        "projects": projects
    }


@router.get("/{project_id}")
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session)
):

    project = (
    db.query(Project)
    .filter(
        Project.id == project_id,
        Project.session_id == session_id
    )
    .first()
)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project