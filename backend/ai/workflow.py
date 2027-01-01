from langgraph.graph import StateGraph, START, END

from backend.ai.state import ArchitectureState
from backend.ai.requirements_agent import analyze_requirements
from backend.ai.solution_architect import generate_solution_architecture
from backend.ai.validator import validate_requirements
from backend.ai.architecture_reviewer import review_architecture
from backend.ai.architecture_rules import check_architecture_rules
from langchain_core.runnables import RunnableConfig


MAX_REVISIONS = 2


# ----------------------------------
# Requirements Analyst
# ----------------------------------

def requirements_analyst(state: ArchitectureState, config: RunnableConfig):

    analysis = analyze_requirements(
        project_name=state["project_name"],
        description=state["description"],
        industry=state["industry"],
        expected_users=state["expected_users"],
        cloud_provider=state["cloud_provider"],
        budget=state["budget"],
        clarifications=state.get("clarifications", []),
        api_key=config.get("configurable", {}).get("gemini_api_key")
    )

    return {
        "requirements_analysis": analysis.model_dump()
    }


# ----------------------------------
# Solution Architect
# ----------------------------------

def solution_architect(state: ArchitectureState, config: RunnableConfig):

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
        ),
        api_key=config.get("configurable", {}).get("gemini_api_key")
    )

    revision_count = state.get("revision_count", 0)

    return {
        "solution_architecture": architecture.model_dump(),
        "revision_count": (
            revision_count + 1 if is_revision else revision_count
        )
    }


# ----------------------------------
# Deterministic Architecture Validator
# ----------------------------------

def deterministic_architecture_validator(state: ArchitectureState):

    issues = check_architecture_rules(
        state["solution_architecture"]
    )

    return {
        "deterministic_issues": issues
    }


# ----------------------------------
# Architecture Reviewer
# ----------------------------------

def architecture_reviewer(state: ArchitectureState, config: RunnableConfig):

    review = review_architecture(
        project_name=state["project_name"],
        description=state["description"],
        requirements_analysis=state["requirements_analysis"],
        solution_architecture=state["solution_architecture"],
        api_key=config.get("configurable", {}).get("gemini_api_key")
    )

    return {
        "architecture_review": review.model_dump()
    }


# ----------------------------------
# Requirements Routing
# ----------------------------------

def route_after_validation(state: ArchitectureState):

    return state["validation_status"]


# ----------------------------------
# Architecture Review Routing
# ----------------------------------

def route_after_review(state: ArchitectureState):

    review_status = state["architecture_review"]["review_status"]

    deterministic_issues = state.get(
        "deterministic_issues", []
    )

    revision_count = state.get("revision_count", 0)

    high_severity_issues = [
        issue for issue in deterministic_issues
        if issue["severity"] in ["critical", "high"]
    ]

    # High-severity deterministic issues require human review
    if high_severity_issues:
        return "human_review"

    # Respect explicit human-review requests
    if review_status == "human_review_required":
        return "human_review"

    # Correctable issues trigger revision
    if deterministic_issues or review_status == "revision_required":

        if revision_count < MAX_REVISIONS:
            return "revise"

        return "revision_limit"

    return "approved"


# ----------------------------------
# Finalization
# ----------------------------------

def finalize_architecture(state: ArchitectureState):

    route = route_after_review(state)

    if route == "approved":
        return {
            "final_review_status": "approved",
            "revision_limit_reached": False
        }

    if route == "revision_limit":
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


# Register nodes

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
    "deterministic_validator",
    deterministic_architecture_validator
)

workflow.add_node(
    "architecture_reviewer",
    architecture_reviewer
)

workflow.add_node(
    "finalize_architecture",
    finalize_architecture
)


# ----------------------------------
# Define Workflow Edges
# ----------------------------------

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


# Solution Architect -> Deterministic Validator

workflow.add_edge(
    "solution_architect",
    "deterministic_validator"
)


# Deterministic Validator -> Architecture Reviewer

workflow.add_edge(
    "deterministic_validator",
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