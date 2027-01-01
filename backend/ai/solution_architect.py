import json

from backend.ai.llm import get_llm
from backend.ai.architecture_schemas import SolutionArchitecture


def generate_solution_architecture(
    project_name: str,
    description: str,
    requirements_analysis: dict,
    previous_architecture: dict | None = None,
    review_feedback: dict | None = None,
    api_key: str | None = None
) -> SolutionArchitecture:

    llm = get_llm(api_key=api_key)

    structured_llm = llm.with_structured_output(
        SolutionArchitecture,
        method="json_schema"
    )

    requirements_json = json.dumps(
        requirements_analysis,
        indent=2
    )

    revision_context = ""

    if previous_architecture is not None and review_feedback is not None:
        revision_context = f"""
    Previous Architecture:
    {json.dumps(previous_architecture, indent=2)}

    Architecture Review Feedback:
    {json.dumps(review_feedback, indent=2)}

    Revision Instructions:
    - Address the reviewer's identified issues.
    - Preserve valid architecture decisions.
    - Explain significant changes.
    - Do not introduce unnecessary complexity.
    - Return the revised architecture using the required schema.
    """

    prompt = f"""
You are a senior enterprise solution architect.

Your responsibility is to design professional,
scalable, secure, and maintainable software architectures.

Project Name:
{project_name}

Project Description:
{description}

Validated Requirements Analysis:
{revision_context}
{requirements_json}


Generate a professional software architecture.

Your responsibilities:

1. Recommend appropriate frontend technologies.
2. Recommend backend technologies and architecture patterns.
3. Recommend suitable database technologies.
4. Recommend cloud infrastructure components.
5. Identify security requirements and controls.
6. Recommend scalability and availability strategies.
7. Explain important architecture decisions.
8. Document architectural trade-offs.
9. Explicitly list assumptions.

Important rules:

- Base recommendations on the supplied requirements.
- Do not invent requirements as confirmed facts.
- Prefer practical solutions over unnecessary complexity.
- Explain why technologies were selected.
- Identify significant technical risks.
- Document assumptions where information is incomplete.
- Avoid recommending microservices unless justified.
- Return the architecture using the required schema.
"""

    result = structured_llm.invoke(prompt)

    return result