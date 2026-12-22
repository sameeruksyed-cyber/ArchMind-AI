from typing import TypedDict


class ArchitectureState(TypedDict):
    project_name: str
    description: str
    clarifications: list[dict]
    requirements_analysis: dict
    validation_status: str
    validation_message: str
    solution_architecture: dict
    industry: str
    expected_users: int
    cloud_provider: str
    budget: float
    architecture_review: dict
    revision_count: int
    revision_limit_reached: bool
    final_review_status: str