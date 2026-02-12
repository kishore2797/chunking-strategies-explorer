"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS
from app.api.routes import chunking, retrieval, samples, health

app = FastAPI(
    title="Chunking Strategies Explorer API",
    version="1.0.0",
    description="Compare and evaluate text chunking strategies for RAG pipelines",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chunking.router, prefix="/api")
app.include_router(retrieval.router, prefix="/api")
app.include_router(samples.router, prefix="/api")
app.include_router(health.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "app": "Chunking Strategies Explorer",
        "version": "1.0.0",
        "docs": "/docs",
        "strategies": ["fixed", "semantic_sentence", "semantic_paragraph", "recursive"],
    }
