"""Chunking API routes — chunk, compare, overlap-compare."""

import time
import asyncio
from typing import List

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    ChunkRequest, ChunkResult, ChunkConfig,
    CompareRequest, CompareResponse,
    OverlapCompareRequest,
)
from app.chunking.fixed import fixed_size_chunks
from app.chunking.semantic import semantic_sentence_chunks, semantic_paragraph_chunks
from app.chunking.recursive import recursive_character_chunks
from app.evaluation.metrics import calculate_metrics

router = APIRouter()

STRATEGY_MAP = {
    "fixed": fixed_size_chunks,
    "semantic_sentence": semantic_sentence_chunks,
    "semantic_paragraph": semantic_paragraph_chunks,
    "recursive": recursive_character_chunks,
}


def _run_strategy(text: str, strategy: str, config: dict) -> ChunkResult:
    func = STRATEGY_MAP.get(strategy)
    if not func:
        raise HTTPException(status_code=400, detail=f"Unknown strategy: {strategy}")

    t0 = time.perf_counter()
    chunks = func(text, **config)
    elapsed = (time.perf_counter() - t0) * 1000

    metrics = calculate_metrics(chunks, text)

    return ChunkResult(
        strategy=strategy,
        config=config,
        chunks=chunks,
        metrics=metrics,
        processing_time_ms=round(elapsed, 2),
    )


def _doc_stats(text: str) -> dict:
    return {
        "char_count": len(text),
        "word_count": len(text.split()),
        "line_count": text.count("\n") + 1,
        "paragraph_count": len([p for p in text.split("\n\n") if p.strip()]),
    }


@router.post("/chunk", response_model=ChunkResult)
async def chunk_text(request: ChunkRequest):
    """Run a single chunking strategy on provided text."""
    config = request.config.model_dump()
    result = await asyncio.to_thread(_run_strategy, request.text, request.strategy, config)
    return result


@router.post("/compare", response_model=CompareResponse)
async def compare_strategies(request: CompareRequest):
    """Run multiple strategies and return comparison results."""
    results: List[ChunkResult] = []
    for entry in request.strategies:
        strategy = entry.get("strategy")
        cfg = entry.get("config", {})
        if not strategy:
            raise HTTPException(status_code=400, detail="Each strategy entry must have a 'strategy' field")
        result = await asyncio.to_thread(_run_strategy, request.text, strategy, cfg)
        results.append(result)

    return CompareResponse(
        results=results,
        document_stats=_doc_stats(request.text),
    )


@router.post("/overlap-compare", response_model=CompareResponse)
async def overlap_compare(request: OverlapCompareRequest):
    """Run same strategy with different overlap values."""
    results: List[ChunkResult] = []
    base = request.base_config.model_dump()

    for ov in request.overlaps:
        cfg = {**base, "overlap": ov}
        result = await asyncio.to_thread(_run_strategy, request.text, request.strategy, cfg)
        results.append(result)

    return CompareResponse(
        results=results,
        document_stats=_doc_stats(request.text),
    )
