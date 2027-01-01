import json

from backend.ai.llm import get_llm
from backend.ai.review_schemas import ArchitectureReview


def review_architecture(
    project_name: str,
    description: str,
    requirements_analysis: dict,
    solution_architecture: dict,
    api_key: str | None = None
) -> ArchitectureReview:

    llm = get_llm(api_key=api_key)

    structured_llm = llm.with_structured_output(
        ArchitectureReview,
        method="json_schema"
    )

    requirements_json = json.dumps(
        requirements_analysis,
        indent=2
    )

    architecture_json = json.dumps(
        solution_architecture,
        indent=2
    )

    prompt = f"""
You are an independent senior enterprise architecture reviewer.

Your responsibility is to critically evaluate a proposed
software architecture against its original requirements.

Project Name:
{project_name}

Project Description:
{description}

Requirements Analysis:
{requirements_json}

Proposed Solution Architecture:
{architecture_json}

Review the architecture across these dimensions:

1. Requirements coverage
2. Technical consistency
3. Security controls and risks
4. Scalability
5. Availability and resilience
6. Cost considerations
7. Compliance claims and assumptions

Important review rules:

- Identify unsupported or incorrect technical claims.
- Identify contradictions between architecture components.
- Identify requirements that are not addressed.
- Flag unsupported regulatory or compliance assumptions.
- Check whether scalability recommendations match expected workloads.
- Check whether availability strategies align with stated targets.
- Identify unnecessary complexity.
- Provide specific, actionable corrections.
- Do not automatically approve the architecture.
- Do not invent regulatory requirements or technical facts.
- Return the review using the required schema.

Review status guidance:

approved:
No material issues remain.

revision_required:
The architecture contains issues that can be corrected.

human_review_required:
The architecture contains high-impact uncertainty
requiring human judgement or specialist verification.
"""

    result = structured_llm.invoke(prompt)

    return result