from unittest.mock import patch

from backend.ai.workflow import architecture_graph


def run_test(name, review_statuses, expected_status, expected_revisions):

    call_count = 0

    def mock_requirements(*args, **kwargs):
        from backend.ai.schemas import RequirementsAnalysis

        return RequirementsAnalysis(
            functional_requirements=["User authentication"],
            non_functional_requirements=["50 concurrent users"],
            missing_information=[],
            clarification_questions=[],
            architecture_considerations=["Azure deployment"],
            critical_missing_information=[],
            optional_missing_information=[]
        )

    def mock_architecture(*args, **kwargs):
        from backend.ai.architecture_schemas import (
            SolutionArchitecture,
            TechnologyRecommendation
        )

        return SolutionArchitecture(
            architecture_overview="Test architecture",
            frontend=TechnologyRecommendation(
                technology="React",
                justification="Test"
            ),
            backend=TechnologyRecommendation(
                technology="FastAPI",
                justification="Test"
            ),
            database=TechnologyRecommendation(
                technology="PostgreSQL",
                justification="Test"
            ),
            cloud_infrastructure=[],
            security_recommendations=[],
            scalability_strategy=[],
            architecture_decisions=[],
            assumptions=[]
        )

    def mock_review(*args, **kwargs):
        nonlocal call_count

        from backend.ai.review_schemas import ArchitectureReview

        status = review_statuses[
            min(call_count, len(review_statuses) - 1)
        ]

        call_count += 1

        return ArchitectureReview(
            review_status=status,
            requirements_coverage="Test",
            technical_consistency="Test",
            security_assessment="Test",
            scalability_assessment="Test",
            availability_assessment="Test",
            cost_assessment="Test",
            issues=[],
            recommended_improvements=[]
        )

    initial_state = {
        "project_name": "Test Project",
        "description": "Test application",
        "industry": "Technology",
        "expected_users": 500,
        "cloud_provider": "Azure",
        "budget": 25000,
        "clarifications": [],
        "requirements_analysis": {},
        "validation_status": "",
        "validation_message": "",
        "solution_architecture": {},
        "architecture_review": {},
        "revision_count": 0,
        "revision_limit_reached": False,
        "final_review_status": ""
    }

    with (
        patch("backend.ai.workflow.analyze_requirements", mock_requirements),
        patch("backend.ai.workflow.generate_solution_architecture", mock_architecture),
        patch("backend.ai.workflow.review_architecture", mock_review)
    ):

        result = architecture_graph.invoke(initial_state)

    assert result["final_review_status"] == expected_status
    assert result["revision_count"] == expected_revisions

    print(f"PASS: {name}")


if __name__ == "__main__":

    run_test(
        "Approved",
        ["approved"],
        "approved",
        0
    )

    run_test(
        "Human Review",
        ["human_review_required"],
        "human_review_required",
        0
    )

    run_test(
        "Revision Succeeds",
        ["revision_required", "approved"],
        "approved",
        1
    )

    run_test(
        "Revision Limit",
        ["revision_required", "revision_required", "revision_required"],
        "revision_limit_reached",
        2
    )