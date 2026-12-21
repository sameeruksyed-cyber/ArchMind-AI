import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI


load_dotenv()


def get_llm():

    api_key = os.getenv("GOOGLE_API_KEY")

    if not api_key:
        raise ValueError(
            "GOOGLE_API_KEY is missing from environment variables"
        )

    llm = ChatGoogleGenerativeAI(
        model="gemini-3.5-flash-lite",
        google_api_key=api_key,
    )

    return llm


if __name__ == "__main__":

    llm = get_llm()

    response = llm.invoke(
        "Explain software architecture in one sentence."
    )

    print("\nGemini Response:\n")

    for block in response.content_blocks:
        if block["type"] == "text":
            print(block["text"])