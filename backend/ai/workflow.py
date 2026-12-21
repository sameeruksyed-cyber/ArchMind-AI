from langgraph.graph import StateGraph, START, END

from backend.ai.state import ArchitectureState


def requirements_analyst(state: ArchitectureState):

    project_name = state["project_name"]
    description = state["description"]

    analysis = (
        f"Project: {project_name}\n"
        f"Requirements received: {description}\n"
        "Status: Ready for architecture analysis."
    )

    return {
        "requirements_analysis": analysis
    }


workflow = StateGraph(ArchitectureState)

workflow.add_node(
    "requirements_analyst",
    requirements_analyst
)

workflow.add_edge(
    START,
    "requirements_analyst"
)

workflow.add_edge(
    "requirements_analyst",
    END
)

architecture_graph = workflow.compile()