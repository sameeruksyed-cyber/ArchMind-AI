from langgraph.graph import StateGraph, START, END

from backend.ai.state import ArchitectureState
from backend.ai.requirements_agent import analyze_requirements
from backend.ai.solution_architect import generate_solution_architecture
from backend.ai.validator import validate_requirements
from backend.ai.architecture_reviewer import review_architecture


MAX_REVISIONS = 2


# ----------------------------------
# Requirements Analyst
# ----------------------------------

def requirements_analyst(state: ArchitectureState):

    analysis = analyze_requirements(
        project_name=state["project_name"],
        description=state["description"],
        industry=state["industry"],
        expected_users=state["expected_users"],
        cloud_provider=state["cloud_provider"],
        budget=state["budget"],
        clarifications=state.get("clarifications", [])
    )

    return {
        "requirements_analysis": analysis.model_dump()
    }


# ----------------------------------
# Solution Architect
# ----------------------------------

def solution_architect(state: ArchitectureState):

    previous_architecture = state.get("solution_architecture") or None
    review_feedback = state.get("architecture_review") or None

    is_revision = (
        previous_architecture is not None
        and review_feedback is not None
    )

    architecture = generate_solution_architecture(
        project_name=state["project_name"],
        description=state["description"],
        requirements_analysis=state["requirements_analysis"],
        previous_architecture=(
            previous_architecture if is_revision else None
        ),
        review_feedback=(
            review_feedback if is_revision else None
        )
    )

    revision_count = state.get("revision_count", 0)

    return {
        "solution_architecture": architecture.model_dump(),
        "revision_count": (
            revision_count + 1 if is_revision else revision_count
        )
    }


# ----------------------------------
# Architecture Reviewer
# ----------------------------------

def architecture_reviewer(state: ArchitectureState):

    review = review_architecture(
        project_name=state["project_name"],
        description=state["description"],
        requirements_analysis=state["requirements_analysis"],
        solution_architecture=state["solution_architecture"]
    )

    return {
        "architecture_review": review.model_dump()
    }


# ----------------------------------
# Routing Functions
# ----------------------------------

def route_after_validation(state: ArchitectureState):

    return state["validation_status"]


def route_after_review(state: ArchitectureState):

    review_status = state["architecture_review"]["review_status"]
    revision_count = state.get("revision_count", 0)

    if review_status == "approved":
        return "approved"

    if review_status == "human_review_required":
        return "human_review"

    if review_status == "revision_required":

        if revision_count < MAX_REVISIONS:
            return "revise"

        return "revision_limit"

    return "human_review"


# ----------------------------------
# Finalization
# ----------------------------------

def finalize_architecture(state: ArchitectureState):

    review_status = state["architecture_review"]["review_status"]
    revision_count = state.get("revision_count", 0)

    if review_status == "approved":
        return {
            "final_review_status": "approved",
            "revision_limit_reached": False
        }

    if review_status == "human_review_required":
        return {
            "final_review_status": "human_review_required",
            "revision_limit_reached": False
        }

    if (
        review_status == "revision_required"
        and revision_count >= MAX_REVISIONS
    ):
        return {
            "final_review_status": "revision_limit_reached",
            "revision_limit_reached": True
        }

    return {
        "final_review_status": "human_review_required",
        "revision_limit_reached": False
    }


# ----------------------------------
# Build LangGraph
# ----------------------------------

workflow = StateGraph(ArchitectureState)

# Register all nodes first
workflow.add_node(
    "requirements_analyst",
    requirements_analyst
)

workflow.add_node(
    "requirements_validator",
    validate_requirements
)

workflow.add_node(
    "solution_architect",
    solution_architect
)

workflow.add_node(
    "architecture_reviewer",
    architecture_reviewer
)

workflow.add_node(
    "finalize_architecture",
    finalize_architecture
)

# Define execution flow
workflow.add_edge(
    START,
    "requirements_analyst"
)

workflow.add_edge(
    "requirements_analyst",
    "requirements_validator"
)

# Requirements validation routing
workflow.add_conditional_edges(
    "requirements_validator",
    route_after_validation,
    {
        "needs_clarification": END,
        "ready_with_assumptions": "solution_architect",
        "ready_for_architecture": "solution_architect"
    }
)

# Architecture generation followed by review
workflow.add_edge(
    "solution_architect",
    "architecture_reviewer"
)

# Architecture review routing
workflow.add_conditional_edges(
    "architecture_reviewer",
    route_after_review,
    {
        "approved": "finalize_architecture",
        "human_review": "finalize_architecture",
        "revise": "solution_architect",
        "revision_limit": "finalize_architecture"
    }
)

# Finalize workflow
workflow.add_edge(
    "finalize_architecture",
    END
)

# Compile executable graph
architecture_graph = workflow.compile()