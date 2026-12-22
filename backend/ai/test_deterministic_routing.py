from backend.ai.workflow import (
    route_after_review,
    finalize_architecture
)


def run_test(
    name,
    review_status,
    deterministic_issues,
    revision_count,
    expected_route,
    expected_final_status=None
):

    state = {
        "architecture_review": {
            "review_status": review_status
        },
        "deterministic_issues": deterministic_issues,
        "revision_count": revision_count
    }

    route = route_after_review(state)

    assert route == expected_route, (
        f"{name}: Expected {expected_route}, got {route}"
    )

    if expected_final_status is not None:

        final_result = finalize_architecture(state)

        assert (
            final_result["final_review_status"]
            == expected_final_status
        )

    print(f"PASS: {name}")


if __name__ == "__main__":

    run_test(
        name="Approved without issues",
        review_status="approved",
        deterministic_issues=[],
        revision_count=0,
        expected_route="approved",
        expected_final_status="approved"
    )

    run_test(
        name="Medium issue triggers revision",
        review_status="approved",
        deterministic_issues=[
            {
                "severity": "medium",
                "category": "technical"
            }
        ],
        revision_count=0,
        expected_route="revise"
    )

    run_test(
        name="High issue triggers human review",
        review_status="approved",
        deterministic_issues=[
            {
                "severity": "high",
                "category": "compliance"
            }
        ],
        revision_count=0,
        expected_route="human_review",
        expected_final_status="human_review_required"
    )

    run_test(
        name="Revision limit enforced",
        review_status="revision_required",
        deterministic_issues=[],
        revision_count=2,
        expected_route="revision_limit",
        expected_final_status="revision_limit_reached"
    )