from backend.ai.workflow import route_after_validation


def test_routing():

    scenarios = [
        {
            "status": "needs_clarification",
            "expected": "needs_clarification"
        },
        {
            "status": "ready_with_assumptions",
            "expected": "ready_with_assumptions"
        },
        {
            "status": "ready_for_architecture",
            "expected": "ready_for_architecture"
        }
    ]

    for scenario in scenarios:

        state = {
            "validation_status": scenario["status"]
        }

        result = route_after_validation(state)

        assert result == scenario["expected"]

        print(
            f"PASS: {scenario['status']}"
        )


if __name__ == "__main__":
    test_routing()