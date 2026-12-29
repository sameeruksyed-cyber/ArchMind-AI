from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from backend.routes.requirements import router as requirements_router
from backend.routes.ai import router as ai_router
import logging

from fastapi import Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("archmind.api")


app = FastAPI(
    title="ArchMind AI",
    description="AI-Powered Enterprise Architecture Platform",
    version="1.0.0",
)


# Allow the Next.js development frontend to access FastAPI.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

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


app.include_router(requirements_router)
app.include_router(ai_router)