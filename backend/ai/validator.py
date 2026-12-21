from backend.ai.state import ArchitectureState


def validate_requirements(state: ArchitectureState):

    analysis = state["requirements_analysis"]

    missing_information = analysis.get(
        "missing_information", []
    )

    if missing_information:
        return {
            "validation_status": "needs_clarification",
            "validation_message": (
                "Additional information is required before "
                "generating the architecture."
            )
        }

    return {
        "validation_status": "ready_for_architecture",
        "validation_message": (
            "Requirements are sufficiently defined "
            "for architecture generation."
        )
    }