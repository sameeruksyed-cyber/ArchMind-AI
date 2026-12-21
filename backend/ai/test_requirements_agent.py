from backend.ai.requirements_agent import analyze_requirements


def main():

    result = analyze_requirements(
        project_name="E-Commerce Platform",
        description=(
            "Build an online shopping platform supporting "
            "50,000 users with payment integration and AWS deployment."
        )
    )

    print(result.model_dump_json(indent=2))


if __name__ == "__main__":
    main()