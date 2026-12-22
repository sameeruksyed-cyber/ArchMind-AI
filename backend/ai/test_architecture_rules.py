from backend.ai.architecture_rules import check_architecture_rules


def main():

    architecture = {
        "database": {
            "technology": "Azure SQL Serverless"
        },
        "scalability_strategy": [
            "Use 100 DTUs for database capacity."
        ],
        "assumptions": [
            "UK GDPR requires six years of data retention."
        ]
    }

    issues = check_architecture_rules(architecture)

    assert len(issues) == 2

    for issue in issues:
        print(
            f"PASS: {issue['category']} issue detected"
        )


if __name__ == "__main__":
    main()