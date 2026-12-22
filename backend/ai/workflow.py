from langgraph.graph import StateGraph, START, END

from backend.ai.state import ArchitectureState
from backend.ai.requirements_agent import analyze_requirements
from backend.ai.solution_architect import generate_solution_architecture
from backend.ai.validator import validate_requirements
from backend.ai.architecture_reviewer import review_architecture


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


def solution_architect(state: ArchitectureState):

    architecture = generate_solution_architecture(
        project_name=state["project_name"],
        description=state["description"],
        requirements_analysis=state["requirements_analysis"]
    )

    return {
        "solution_architecture": architecture.model_dump()
    }


def route_after_validation(state: ArchitectureState):

    return state["validation_status"]


workflow = StateGraph(ArchitectureState)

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

workflow.add_edge(
    START,
    "requirements_analyst"
)

workflow.add_edge(
    "requirements_analyst",
    "requirements_validator"
)

workflow.add_conditional_edges(
    "requirements_validator",
    route_after_validation,
    {
        "needs_clarification": END,
        "ready_with_assumptions": "solution_architect",
        "ready_for_architecture": "solution_architect"
    }
)

workflow.add_edge(
    "solution_architect",
    "architecture_reviewer"
)

workflow.add_edge(
    "architecture_reviewer",
    END
)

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

workflow.add_node(
    "architecture_reviewer",
    architecture_reviewer
)
architecture_graph = workflow.compile()