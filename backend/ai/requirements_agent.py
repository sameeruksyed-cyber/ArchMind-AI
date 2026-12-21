from backend.ai.llm import get_llm
from backend.ai.schemas import RequirementsAnalysis


def analyze_requirements(
    project_name: str,
    description: str
) -> RequirementsAnalysis:

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        RequirementsAnalysis,
        method="json_schema"
    )

    prompt = f"""
You are a senior software requirements analyst.

Analyze the following software project.

Project Name:
{project_name}

Project Description:
{description}

Your responsibilities:

1. Identify functional requirements.
2. Identify non-functional requirements.
3. Identify missing information.
4. Generate clarification questions.
5. Identify important architecture considerations.

Important rules:
- Do not invent requirements as confirmed facts.
- Clearly identify assumptions and missing details.
- Focus on enterprise software engineering.
- Keep recommendations practical and specific.
- Return the analysis using the required schema.
"""

    result = structured_llm.invoke(prompt)

    return result
