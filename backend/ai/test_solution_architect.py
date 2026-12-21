from backend.ai.solution_architect import generate_solution_architecture


def main():

    requirements_analysis = {
        "functional_requirements": [
            "User authentication",
            "Product catalogue",
            "Shopping cart",
            "Payment processing"
        ],
        "non_functional_requirements": [
            "Support 2,000 concurrent users",
            "High availability",
            "Secure payment processing"
        ],
        "missing_information": [],
        "clarification_questions": [],
        "architecture_considerations": [
            "AWS deployment",
            "Database scalability",
            "PCI-DSS considerations"
        ],
        "critical_missing_information": [],
        "optional_missing_information": []
    }

    result = generate_solution_architecture(
        project_name="E-Commerce Platform",
        description=(
            "Build an online shopping platform with "
            "50,000 registered users and 2,000 concurrent users."
        ),
        requirements_analysis=requirements_analysis
    )

    print(result.model_dump_json(indent=2))


if __name__ == "__main__":
    main()