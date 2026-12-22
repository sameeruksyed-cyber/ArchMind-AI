from typing import TypedDict


class ArchitectureState(TypedDict):

    # Project requirements
    project_name: str
    description: str
    industry: str
    expected_users: int
    cloud_provider: str
    budget: float

    # Human clarification
    clarifications: list[dict]

    # Requirements analysis
    requirements_analysis: dict
    validation_status: str
    validation_message: str

    # Architecture generation
    solution_architecture: dict

    # Architecture validation
    deterministic_issues: list[dict]
    architecture_review: dict

    # Revision tracking
    revision_count: int
    revision_limit_reached: bool

    # Final workflow outcome
    final_review_status: str