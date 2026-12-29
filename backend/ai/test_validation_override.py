from unittest.mock import patch

from backend.ai.workflow import architecture_graph
from backend.ai.schemas import RequirementsAnalysis
from backend.ai.architecture_schemas import (
    SolutionArchitecture,
    TechnologyRecommendation,
)
from backend.ai.review_schemas import ArchitectureReview


def mock_requirements(*args, **kwargs):
    return RequirementsAnalysis(
        functional_requirements=["Ticket management"],
        non_functional_requirements=["50 concurrent users"],
        missing_information=[],
        clarification_questions=[],
        architecture_considerations=["Azure deployment"],
        critical_missing_information=[],
        optional_missing_information=[],
    )


def mock_architecture(*args, **kwargs):
    return SolutionArchitecture(
        architecture_overview="Azure customer support portal",
        frontend=TechnologyRecommendation(
            technology="React",
            justification="Web interface",
        ),
        backend=TechnologyRecommendation(
            technology="FastAPI",
            justification="REST API",
        ),
        database=TechnologyRecommendation(
            technology="Azure SQL Serverless",
            justification="Managed relational database",
        ),
        cloud_infrastructure=[],
        security_recommendations=[],
        scalability_strategy=[
            "Use DTUs for database capacity planning",
        ],
        architecture_decisions=[],
        assumptions=[
            "UK GDPR requires six years of data retention",
        ],
    )


def mock_review(*args, **kwargs):
    return ArchitectureReview(
        review_status="approved",
        requirements_coverage="Approved",
        technical_consistency="Approved",
        security_assessment="Approved",
        scalability_assessment="Approved",
        availability_assessment="Approved",
        cost_assessment="Approved",
        issues=[],
        recommended_improvements=[],
    )


def test_deterministic_validation_overrides_ai_approval():
    initial_state = {
        "project_name": "Customer Support Portal",
        "description": "Customer support application",
        "industry": "Technology",
        "expected_users": 500,
        "cloud_provider": "Azure",
        "budget": 25000,
        "clarifications": [],
        "requirements_analysis": {},
        "validation_status": "",
        "validation_message": "",
        "solution_architecture": {},
        "deterministic_issues": [],
        "architecture_review": {},
        "revision_count": 0,
        "revision_limit_reached": False,
        "final_review_status": "",
    }

    with (
        patch(
            "backend.ai.workflow.analyze_requirements",
            mock_requirements,
        ),
        patch(
            "backend.ai.workflow.generate_solution_architecture",
            mock_architecture,
        ),
        patch(
            "backend.ai.workflow.review_architecture",
            mock_review,
        ),
    ):
        result = architecture_graph.invoke(initial_state)

    # The mocked AI reviewer approves the architecture.
    assert result["architecture_review"]["review_status"] == "approved"

    # Deterministic rules independently identify two issues.
    assert len(result["deterministic_issues"]) == 2

    # Critical findings override the AI approval.
    assert result["final_review_status"] == "human_review_required"

    # Human review is required without unnecessary revision attempts.
    assert result["revision_count"] == 0