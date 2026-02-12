"""Fixed-size character chunking strategy."""

from typing import List, Optional
from app.chunking.base import build_chunk_items
from app.models.schemas import ChunkItem


def fixed_size_chunks(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200,
    **kwargs,
) -> List[ChunkItem]:
    """Split text into fixed-size character chunks with overlap."""
    if not text.strip():
        return []

    raw_chunks: List[str] = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunk = text[start:end]
        if chunk.strip():
            raw_chunks.append(chunk)
        step = chunk_size - overlap
        if step <= 0:
            step = max(1, chunk_size // 2)
        start += step

    return build_chunk_items(raw_chunks, text, overlap)
