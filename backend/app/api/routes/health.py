"""Health check API route."""

from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app.config import EMBEDDING_MODEL

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Backend health check with library versions."""
    try:
        import nltk
        nltk_ok = True
    except ImportError:
        nltk_ok = False

    return HealthResponse(
        status="healthy",
        nltk_available=nltk_ok,
        embedding_model=EMBEDDING_MODEL,
        strategies=["fixed", "semantic_sentence", "semantic_paragraph", "recursive"],
    )
