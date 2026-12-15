from pydantic import BaseModel, Field
from typing import Literal


class ProjectRequirements(BaseModel):

    project_name: str = Field(
        min_length=3,
        max_length=100
    )

    industry: str = Field(
        min_length=2,
        max_length=100
    )

    description: str = Field(
        min_length=10
    )

    expected_users: int = Field(
        gt=0
    )

    cloud_provider: Literal[
        "AWS",
        "Azure",
        "GCP",
        "Not Sure"
    ]

    budget: float = Field(
        ge=0
    )