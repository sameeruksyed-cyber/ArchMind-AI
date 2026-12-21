from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import SessionLocal
from backend.models.project import Project
from backend.ai.workflow import architecture_graph


router = APIRouter(
    prefix="/ai",
    tags=["AI Architecture"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/analyze/{project_id}")
def analyze_project(
    project_id: int,
    db: Session = Depends(get_db)
):

    project = db.get(Project, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    initial_state = {
        "project_name": project.project_name,
        "description": project.description,
        "requirements_analysis": ""
    }

    result = architecture_graph.invoke(initial_state)

    return {
    "project_id": project.id,
    "project_name": project.project_name,
    "requirements_analysis": result["requirements_analysis"],
    "validation_status": result["validation_status"],
    "validation_message": result["validation_message"],
    "status": "analysis_completed"
    }