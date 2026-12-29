from fastapi.testclient import TestClient

from backend.main import app


def test_unexpected_error_returns_safe_response():
    test_path = "/__test_unexpected_error__"

    def raise_unexpected_error():
        raise RuntimeError("Sensitive internal error details")

    app.add_api_route(
        test_path,
        raise_unexpected_error,
        methods=["GET"],
        include_in_schema=False,
    )

    with TestClient(
        app,
        raise_server_exceptions=False,
    ) as client:
        response = client.get(test_path)

    assert response.status_code == 500

    assert response.json() == {
        "error": {
            "code": "INTERNAL_SERVER_ERROR",
            "message": "An unexpected server error occurred.",
        }
    }

    assert "Sensitive internal error details" not in response.text