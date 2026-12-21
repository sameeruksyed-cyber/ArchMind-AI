from pydantic import BaseModel, Field


class TechnologyRecommendation(BaseModel):

    technology: str = Field(
        description="Recommended technology or framework"
    )

    justification: str = Field(
        description="Reason for selecting this technology"
    )


class ArchitectureDecision(BaseModel):

    decision: str = Field(
        description="Architecture decision"
    )

    justification: str = Field(
        description="Reason for the decision"
    )

    trade_offs: list[str] = Field(
        description="Advantages, limitations and trade-offs"
    )


class SolutionArchitecture(BaseModel):

    architecture_overview: str = Field(
        description="High-level description of the proposed architecture"
    )

    frontend: TechnologyRecommendation

    backend: TechnologyRecommendation

    database: TechnologyRecommendation

    cloud_infrastructure: list[TechnologyRecommendation]

    security_recommendations: list[str]

    scalability_strategy: list[str]

    architecture_decisions: list[ArchitectureDecision]

    assumptions: list[str]