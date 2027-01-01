import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI


load_dotenv()


def get_llm(api_key: str | None = None):
    """
    Create a Gemini LLM instance.

    If an API key is provided, use that key.
    Otherwise, fall back to the local environment variable.

    The key is never stored in a global variable.
    """

    resolved_api_key = api_key

    if resolved_api_key is None:
        resolved_api_key = os.getenv("GOOGLE_API_KEY")

    if not resolved_api_key or not resolved_api_key.strip():
        raise ValueError(
            "A Google Gemini API key is required."
        )

    return ChatGoogleGenerativeAI(
        model="gemini-3.5-flash-lite",
        google_api_key=resolved_api_key.strip(),
    )


if __name__ == "__main__":

    llm = get_llm()

    response = llm.invoke(
        "Explain software architecture in one sentence."
    )

    print("\nGemini Response:\n")

    for block in response.content_blocks:
        if block["type"] == "text":
            print(block["text"])