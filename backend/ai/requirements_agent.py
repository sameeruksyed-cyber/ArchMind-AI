from backend.ai.llm import get_llm
from backend.ai.schemas import RequirementsAnalysis


def analyze_requirements(
    project_name: str,
    description: str,
    clarifications: list[dict] | None = None
) -> RequirementsAnalysis:

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        RequirementsAnalysis,
        method="json_schema"
    )

    clarification_text = ""

    if clarifications:
        clarification_text = "\nHuman Clarifications:\n"

        for item in clarifications:
            clarification_text += (
                f"Question: {item['question']}\n"
                f"Answer: {item['answer']}\n\n"
            )

    prompt = f"""
You are a senior software requirements analyst.

Analyze the following software project.

Project Name:
{project_name}

Project Description:
{description}

{clarification_text}

Your responsibilities:

1. Identify functional requirements.
2. Identify non-functional requirements.
3. Identify missing information.
4. Generate clarification questions.
5. Identify important architecture considerations.

Important rules:
- Treat human clarification answers as confirmed information.
- Do not ask questions that have already been answered.
- Do not invent requirements as confirmed facts.
- Identify unresolved ambiguities.
- Keep recommendations practical and specific.
- Return the analysis using the required schema.
"""

    result = structured_llm.invoke(prompt)

    return result