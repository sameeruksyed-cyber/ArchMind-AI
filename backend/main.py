
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from backend.routes.requirements import router as requirements_router
from backend.routes.ai import router as ai_router
import logging

from fastapi import Request
from fastapi.responses import JSONResponse

from fastapi import Depends, Response
from backend.security.session import get_or_create_session

import os
from dotenv import load_dotenv

load_dotenv()

APP_ENV = os.getenv("APP_ENV", "development")

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN")

if not FRONTEND_ORIGIN:
    raise RuntimeError(
        "FRONTEND_ORIGIN must be configured."
    )

FRONTEND_ORIGIN = FRONTEND_ORIGIN.rstrip("/")

logger = logging.getLogger("archmind.api")


app = FastAPI(
    title="ArchMind AI",
    description="AI-Powered Enterprise Architecture Platform",
    version="1.0.0",
)


# Allow the Next.js development frontend to access FastAPI.
# Allow only the approved Next.js frontend origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_ORIGIN,
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=[
        "Content-Type",
        "X-Gemini-API-Key",
    ],
)

# ----------------------------------
# CSRF Origin Protection
# ----------------------------------

ALLOWED_ORIGINS = {
    FRONTEND_ORIGIN,
}


@app.middleware("http")
async def csrf_origin_protection(
    request: Request,
    call_next
):
    # Only protect state-changing requests.
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:

        origin = request.headers.get("origin")

        # Browser requests must come from an approved origin.
        if origin not in ALLOWED_ORIGINS:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "Request origin is not allowed."
                }
            )

    return await call_next(request)

@app.exception_handler(Exception)
async def unexpected_error_handler(
    request: Request,
    exc: Exception,
):
    logger.error(
        "Unexpected API error: %s %s",
        request.method,
        request.url.path,
        exc_info=(type(exc), exc, exc.__traceback__),
    )

    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected server error occurred.",
            }
        },
    )



@app.get("/")
def home():
    return {
        "message": "Welcome to ArchMind AI",
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }

@app.get("/session")
def get_session(
    session_id: str = Depends(get_or_create_session)
):
    return {
        "status": "active",
        "session_initialized": True
    }

app.include_router(requirements_router)
app.include_router(ai_router)