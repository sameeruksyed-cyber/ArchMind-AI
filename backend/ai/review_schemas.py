from typing import Literal

from pydantic import BaseModel, Field


class ArchitectureIssue(BaseModel):

    category: Literal[
        "requirements",
        "technical",
        "security",
        "scalability",
        "availability",
        "cost",
        "compliance",
        "assumptions"
    ]

    severity: Literal[
        "critical",
        "high",
        "medium",
        "low"
    ]

    description: str = Field(
        min_length=10,
        description="Explanation of the architecture issue"
    )

    recommendation: str = Field(
        min_length=10,
        description="Recommended corrective action"
    )


class ArchitectureReview(BaseModel):

    review_status: Literal[
        "approved",
        "revision_required",
        "human_review_required"
    ]

    requirements_coverage: str = Field(
        description="Assessment of how well the architecture satisfies requirements"
    )

    technical_consistency: str = Field(
        description="Assessment of technology compatibility and design consistency"
    )

    security_assessment: str = Field(
        description="Assessment of security controls and risks"
    )

    scalability_assessment: str = Field(
        description="Assessment of scalability against expected workloads"
    )

    availability_assessment: str = Field(
        description="Assessment of the proposed availability strategy"
    )

    cost_assessment: str = Field(
        description="Assessment of architecture cost considerations"
    )

    issues: list[ArchitectureIssue] = Field(
        description="Issues identified during architecture review"
    )

    recommended_improvements: list[str] = Field(
        description="Suggested improvements to the architecture"
    )
