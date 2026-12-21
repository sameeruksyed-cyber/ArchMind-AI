from pydantic import BaseModel, Field


class RequirementsAnalysis(BaseModel):

    functional_requirements: list[str] = Field(
        description="Functional requirements identified from the project"
    )

    non_functional_requirements: list[str] = Field(
        description="Performance, scalability, security and availability requirements"
    )

    missing_information: list[str] = Field(
        description="Important information missing from the project requirements"
    )

    clarification_questions: list[str] = Field(
        description="Questions that should be answered before architecture design"
    )

    architecture_considerations: list[str] = Field(
        description="Technical considerations relevant to the proposed architecture"
    )