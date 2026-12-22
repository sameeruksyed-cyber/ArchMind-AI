from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.database import SessionLocal
from backend.models.project import Project
from backend.models.clarification import ClarificationRequest
from backend.models.clarification_db import ProjectClarification
from backend.ai.workflow import architecture_graph


router = APIRouter(
    prefix="/ai",
    tags=["AI Architecture"]
)


# ----------------------------------
# Database Session
# ----------------------------------

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# ----------------------------------
# Analyse Project
# ----------------------------------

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

    clarification_records = (
        db.query(ProjectClarification)
        .filter(
            ProjectClarification.project_id == project_id
        )
        .order_by(ProjectClarification.id.asc())
        .all()
    )

    clarifications = [
        {
            "question": item.question,
            "answer": item.answer
        }
        for item in clarification_records
    ]

    initial_state = {
        "project_name": project.project_name,
        "description": project.description,
        "industry": project.industry,
        "expected_users": project.expected_users,
        "cloud_provider": project.cloud_provider,
        "budget": project.budget,
        "clarifications": clarifications,
        "requirements_analysis": {},
        "validation_status": "",
        "validation_message": "",
        "solution_architecture": {},
        "deterministic_issues": [],
        "architecture_review": {},
        "revision_count": 0,
        "revision_limit_reached": False,
        "final_review_status": ""
    }

    result = architecture_graph.invoke(
        initial_state
    )

    return {
        "project_id": project.id,
        "project_name": project.project_name,
        "requirements_analysis": result["requirements_analysis"],
        "validation_status": result["validation_status"],
        "validation_message": result["validation_message"],
        "solution_architecture": (
            result.get("solution_architecture") or None
        ),
        "deterministic_issues": result.get(
            "deterministic_issues", []
        ),
        "architecture_review": (
            result.get("architecture_review") or None
        ),
        "revision_count": result.get(
            "revision_count", 0
        ),
        "revision_limit_reached": result.get(
            "revision_limit_reached", False
        ),
        "final_review_status": (
            result.get("final_review_status") or None
        ),
        "status": "analysis_completed"
    }


# ----------------------------------
# Submit Human Clarifications
# ----------------------------------

@router.post("/clarify/{project_id}", status_code=201)
def submit_clarifications(
    project_id: int,
    clarification_request: ClarificationRequest,
    db: Session = Depends(get_db)
):

    project = db.get(Project, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    clarification_records = []

    try:
        for item in clarification_request.answers:

            clarification = ProjectClarification(
                project_id=project_id,
                question=item.question,
                answer=item.answer
            )

            db.add(clarification)
            clarification_records.append(clarification)

        db.commit()

        for clarification in clarification_records:
            db.refresh(clarification)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save clarification answers"
        )

    return {
        "message": "Clarification answers saved successfully",
        "project_id": project_id,
        "saved_answers": len(clarification_records),
        "status": "clarifications_saved"
    }