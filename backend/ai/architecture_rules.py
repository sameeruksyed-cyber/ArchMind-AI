import json
import re


def check_architecture_rules(architecture: dict) -> list[dict]:
    issues = []

    architecture_text = json.dumps(
        architecture,
        ensure_ascii=False
    ).lower()

    # Rule 1: Azure SQL Serverless uses vCore-based pricing
    if (
        "azure sql" in architecture_text
        and "serverless" in architecture_text
        and re.search(r"\bdtus?\b", architecture_text)
    ):
        issues.append({
            "category": "technical",
            "severity": "medium",
            "description": (
                "Azure SQL Serverless was described using "
                "DTU-based capacity terminology."
            ),
            "recommendation": (
                "Use vCore-based terminology and verify "
                "the selected Azure SQL configuration."
            )
        })

    # Rule 2: Flag unsupported universal GDPR retention claims
    if (
        "gdpr" in architecture_text
        and re.search(
            r"(six|6)\s+years?",
            architecture_text
        )
    ):
        issues.append({
            "category": "compliance",
            "severity": "high",
            "description": (
                "The architecture contains a six-year GDPR "
                "retention claim requiring verification."
            ),
            "recommendation": (
                "Do not assume a universal six-year retention "
                "period. Define retention based on purpose "
                "and applicable legal obligations."
            )
        })

    return issues