from backend.ai.state import ArchitectureState


def validate_requirements(state: ArchitectureState):

    analysis = state["requirements_analysis"]

    critical = analysis.get(
        "critical_missing_information", []
    )

    optional = analysis.get(
        "optional_missing_information", []
    )

    if critical:
        return {
            "validation_status": "needs_clarification",
            "validation_message": (
                "Critical requirements are missing. "
                "User clarification is required."
            )
        }

    if optional:
        return {
            "validation_status": "ready_with_assumptions",
            "validation_message": (
                "Architecture generation can proceed "
                "with documented assumptions."
            )
        }

    return {
        "validation_status": "ready_for_architecture",
        "validation_message": (
            "Requirements are sufficiently defined "
            "for architecture generation."
        )
    }