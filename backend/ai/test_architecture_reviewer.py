from backend.ai.architecture_reviewer import review_architecture


def main():

    requirements_analysis = {
        "functional_requirements": [
            "User authentication",
            "Ticket creation",
            "Ticket tracking",
            "Role-based access control"
        ],
        "non_functional_requirements": [
            "Support 50 concurrent users",
            "99.9% availability",
            "UK data protection compliance"
        ]
    }

    solution_architecture = {
        "architecture_overview": (
            "Customer support portal hosted on Azure."
        ),
        "frontend": {
            "technology": "React",
            "justification": "Component-based UI"
        },
        "backend": {
            "technology": "Node.js",
            "justification": "API development"
        },
        "database": {
            "technology": "Azure SQL Serverless",
            "justification": "Managed relational database"
        },
        "security_recommendations": [
            "Use HTTPS",
            "Apply role-based access control"
        ],
        "scalability_strategy": [
            "Use DTUs for Azure SQL Serverless capacity planning"
        ],
        "architecture_decisions": [],
        "assumptions": [
            "UK GDPR requires all support tickets to be retained for six years"
        ]
    }

    result = review_architecture(
        project_name="Customer Support Portal",
        description=(
            "A support portal for 500 registered users "
            "and 50 concurrent users, hosted on Azure."
        ),
        requirements_analysis=requirements_analysis,
        solution_architecture=solution_architecture
    )

    print(result.model_dump_json(indent=2))


if __name__ == "__main__":
    main()