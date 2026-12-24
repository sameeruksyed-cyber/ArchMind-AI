from fastapi import FastAPI

from backend.routes.requirements import router as requirements_router
from backend.routes.ai import router as ai_router
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="ArchMind AI",
    description="AI-Powered Enterprise Architecture Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to ArchMind AI",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(requirements_router)
app.include_router(ai_router)