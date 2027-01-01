from fastapi import APIRouter, Depends, HTTPException, Header

from sqlalchemy import func, select
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.database import SessionLocal

from backend.models.project import Project
from backend.models.clarification import ClarificationRequest
from backend.models.clarification_db import ProjectClarification
from backend.models.architecture_generation import ArchitectureGeneration

from backend.ai.workflow import architecture_graph
from backend.security.session import get_or_create_session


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
# Analyse Project and Save Generation
# ----------------------------------

@router.post("/analyze/{project_id}")
def analyze_project(
    project_id: int,
    db: Session = Depends(get_db),
    x_gemini_api_key: str | None = Header(
        default=None,
        alias="X-Gemini-API-Key"
    ),
    session_id: str = Depends(get_or_create_session),
): 

    if not x_gemini_api_key or not x_gemini_api_key.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide your Gemini API key."
        )   

    # Retrieve project from PostgreSQL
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

    # Retrieve saved human clarifications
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

    # Prepare LangGraph shared state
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

    # Execute LangGraph workflow
    result = architecture_graph.invoke(
    initial_state,
    config={
        "configurable": {
            "gemini_api_key": x_gemini_api_key.strip()
        }
    }
    )

    

    # ----------------------------------
    # Save Architecture Generation
    # ----------------------------------

    try:

        # Complete the earlier read transaction before
        # acquiring the project row lock.
        db.rollback()

        # Lock the project row while assigning a version.
        # Concurrent requests for the same project will
        # wait for this transaction to complete.
        locked_project = db.execute(
        select(Project)
        .where(
            Project.id == project_id,
            Project.session_id == session_id
         )
         .with_for_update()
        ).scalar_one_or_none()

        if locked_project is None:
            db.rollback()
            raise HTTPException(
                status_code=404,
                detail="Project no longer exists"
            )

        # Find the latest generation version
        latest_version = db.execute(
            select(
                func.max(ArchitectureGeneration.version)
            ).where(
                ArchitectureGeneration.project_id == project_id
            )
        ).scalar()

        # Calculate the next version
        next_version = (latest_version or 0) + 1

        # Create architecture generation record
        generation = ArchitectureGeneration(
            project_id=project_id,
            version=next_version,
            requirements_analysis=result["requirements_analysis"],
            solution_architecture=(
                result.get("solution_architecture") or None
            ),
            architecture_review=(
                result.get("architecture_review") or None
            ),
            deterministic_issues=result.get(
                "deterministic_issues", []
            ),
            validation_status=result["validation_status"],
            final_review_status=(
                result.get("final_review_status") or None
            ),
            revision_count=result.get("revision_count", 0)
        )

        # Save to PostgreSQL
        db.add(generation)
        db.commit()

        # Retrieve database-generated values
        db.refresh(generation)

    except HTTPException:
        raise

    except SQLAlchemyError as error:

        db.rollback()

        # Log the error without exposing database credentials
        # or internal details to the API caller.
        raise HTTPException(
            status_code=500,
            detail="Unable to save architecture generation"
        ) from error

    # ----------------------------------
    # Return API Response
    # ----------------------------------

    return {
        "project_id": project.id,
        "project_name": project.project_name,

        # Database persistence details
        "generation_id": generation.id,
        "generation_version": generation.version,

        # Requirements analysis
        "requirements_analysis": result["requirements_analysis"],
        "validation_status": result["validation_status"],
        "validation_message": result["validation_message"],

        # Generated architecture
        "solution_architecture": (
            result.get("solution_architecture") or None
        ),

        # Quality validation
        "deterministic_issues": result.get(
            "deterministic_issues", []
        ),

        "architecture_review": (
            result.get("architecture_review") or None
        ),

        # Revision tracking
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
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session),
):

    # Verify that the project exists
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

    clarification_records = []

    try:

        # Create clarification records
        for item in clarification_request.answers:

            clarification = ProjectClarification(
                project_id=project_id,
                question=item.question,
                answer=item.answer
            )

            db.add(clarification)
            clarification_records.append(clarification)

        # Save all answers in one transaction
        db.commit()

        # Refresh saved records
        for clarification in clarification_records:
            db.refresh(clarification)

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save clarification answers"
        ) from error

    return {
        "message": "Clarification answers saved successfully",
        "project_id": project_id,
        "saved_answers": len(clarification_records),
        "status": "clarifications_saved"
    }

@router.get("/generations/{project_id}")
def get_architecture_generations(
    project_id: int,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session),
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

    generations = (
        db.query(ArchitectureGeneration)
        .filter(
            ArchitectureGeneration.project_id == project_id
        )
        .order_by(ArchitectureGeneration.version.desc())
        .all()
    )

    return {
        "project_id": project_id,
        "project_name": project.project_name,
        "total_generations": len(generations),
        "generations": [
            {
                "generation_id": item.id,
                "version": item.version,
                "validation_status": item.validation_status,
                "final_review_status": item.final_review_status,
                "revision_count": item.revision_count,
                "created_at": item.created_at
            }
            for item in generations
        ]
    }

@router.get("/generations/{project_id}/{version}")
def get_architecture_generation(
    project_id: int,
    version: int,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_or_create_session),
):

    generation = (
    db.query(ArchitectureGeneration)
    .join(
        Project,
        ArchitectureGeneration.project_id == Project.id
    )
    .filter(
        ArchitectureGeneration.project_id == project_id,
        ArchitectureGeneration.version == version,
        Project.session_id == session_id
    )
    .first()
)

    if not generation:
        raise HTTPException(
            status_code=404,
            detail="Architecture generation not found"
        )

    return {
        "generation_id": generation.id,
        "project_id": generation.project_id,
        "version": generation.version,
        "requirements_analysis": generation.requirements_analysis,
        "solution_architecture": generation.solution_architecture,
        "architecture_review": generation.architecture_review,
        "deterministic_issues": generation.deterministic_issues,
        "validation_status": generation.validation_status,
        "final_review_status": generation.final_review_status,
        "revision_count": generation.revision_count,
        "created_at": generation.created_at
    }