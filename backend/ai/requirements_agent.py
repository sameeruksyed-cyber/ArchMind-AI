from backend.ai.llm import get_llm
from backend.ai.schemas import RequirementsAnalysis


def analyze_requirements(
    project_name: str,
    description: str,
    industry: str,
    expected_users: int,
    cloud_provider: str,
    budget: float,
    clarifications: list[dict] | None = None,
    api_key: str | None = None
    ) -> RequirementsAnalysis:

    llm = get_llm(api_key=api_key)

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

Analyze the following software project. Treat the structured project fields as confirmed user inputs.

Do not classify information already supplied in those fields
as missing.

Do not assume expected_users means concurrent users.

Use human clarifications to resolve ambiguities.

Industry:
{industry}

Expected Users:
{expected_users}

Preferred Cloud Provider:
{cloud_provider}

Estimated Budget:
{budget}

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
6. Classify missing information into critical and optional categories.

Critical missing information:
- Information essential to making safe or meaningful architecture decisions.
- Requirements whose absence creates substantial security,
  compliance, functionality, or capacity-planning uncertainty.

Optional missing information:
- Details that can reasonably be addressed using documented assumptions.
- Preferences that do not fundamentally change the proposed architecture.

Important:
- Do not classify every missing detail as critical.
- Do not treat inferred requirements as confirmed facts.
- Do not repeat questions already answered through human clarifications.
- Ensure critical and optional missing information are consistent
  with the overall missing_information list.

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