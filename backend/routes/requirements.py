from fastapi import APIRouter

from backend.models.requirements import ProjectRequirements


router = APIRouter(
    prefix="/requirements",
    tags=["Requirements"]
)


@router.post("/")
def submit_requirements(
    requirements: ProjectRequirements
):

    return {
        "message": "Project requirements received successfully",
        "project_name": requirements.project_name,
        "industry": requirements.industry,
        "expected_users": requirements.expected_users,
        "cloud_provider": requirements.cloud_provider,
        "budget": requirements.budget,
        "status": "validated"
    }