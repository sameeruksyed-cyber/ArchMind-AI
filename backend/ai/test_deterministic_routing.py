import pytest

from backend.ai.workflow import (
    route_after_review,
    finalize_architecture,
)


@pytest.mark.parametrize(
    "name, review_status, deterministic_issues, revision_count, expected_route, expected_final_status",
    [
        (
            "Approved without issues",
            "approved",
            [],
            0,
            "approved",
            "approved",
        ),
        (
            "Medium issue triggers revision",
            "approved",
            [
                {
                    "severity": "medium",
                    "category": "technical",
                }
            ],
            0,
            "revise",
            None,
        ),
        (
            "High issue triggers human review",
            "approved",
            [
                {
                    "severity": "high",
                    "category": "compliance",
                }
            ],
            0,
            "human_review",
            "human_review_required",
        ),
        (
            "Revision limit enforced",
            "revision_required",
            [],
            2,
            "revision_limit",
            "revision_limit_reached",
        ),
    ],
)
def test_deterministic_routing(
    name,
    review_status,
    deterministic_issues,
    revision_count,
    expected_route,
    expected_final_status,
):
    state = {
        "architecture_review": {
            "review_status": review_status,
        },
        "deterministic_issues": deterministic_issues,
        "revision_count": revision_count,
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
        ), (
            f"{name}: Expected final status "
            f"{expected_final_status}, got "
            f"{final_result['final_review_status']}"
        )