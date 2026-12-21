from typing import TypedDict


class ArchitectureState(TypedDict):
    project_name: str
    description: str
    clarifications: list[dict]
    requirements_analysis: dict
    validation_status: str
    validation_message: str