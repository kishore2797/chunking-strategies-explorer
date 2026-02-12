"""Retrieval simulation API route."""

import time
import asyncio
from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    RetrievalRequest, RetrievalResponse, RetrievalStrategyResult,
)
from app.chunking.fixed import fixed_size_chunks
from app.chunking.semantic import semantic_sentence_chunks, semantic_paragraph_chunks
from app.chunking.recursive import recursive_character_chunks
from app.evaluation.retrieval import simulate_retrieval

router = APIRouter()

STRATEGY_MAP = {
    "fixed": fixed_size_chunks,
    "semantic_sentence": semantic_sentence_chunks,
    "semantic_paragraph": semantic_paragraph_chunks,
    "recursive": recursive_character_chunks,
}


def _run_retrieval(text, query, strategies, top_k):
    results = []
    for entry in strategies:
        strategy = entry.get("strategy")
        cfg = entry.get("config", {})
        func = STRATEGY_MAP.get(strategy)
        if not func:
            continue
        chunks = func(text, **cfg)
        hits = simulate_retrieval(chunks, query, top_k)
        results.append(RetrievalStrategyResult(strategy=strategy, hits=hits))
    return results


@router.post("/retrieve", response_model=RetrievalResponse)
async def retrieval_sim(request: RetrievalRequest):
    """Simulate retrieval query against each chunking strategy."""
    t0 = time.perf_counter()
    results = await asyncio.to_thread(
        _run_retrieval, request.text, request.query, request.strategies, request.top_k
    )
    elapsed = (time.perf_counter() - t0) * 1000

    return RetrievalResponse(
        query=request.query,
        results=results,
        processing_time_ms=round(elapsed, 2),
    )
