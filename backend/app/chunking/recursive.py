"""Recursive character text splitting strategy."""

from typing import List, Optional
from app.chunking.base import build_chunk_items
from app.models.schemas import ChunkItem
from app.config import DEFAULT_SEPARATORS


def _recursive_split(
    text: str,
    separators: List[str],
    chunk_size: int,
    keep_separator: bool,
) -> List[str]:
    """Recursively split text using separators in priority order."""
    if len(text) <= chunk_size:
        return [text] if text.strip() else []

    sep = separators[0] if separators else ""
    remaining_seps = separators[1:] if len(separators) > 1 else [""]

    if not sep:
        # Final fallback: hard character split
        chunks = []
        for i in range(0, len(text), chunk_size):
            piece = text[i:i + chunk_size]
            if piece.strip():
                chunks.append(piece)
        return chunks

    parts = text.split(sep)
    result: List[str] = []
    current = ""

    for i, part in enumerate(parts):
        piece = part if not keep_separator or i == 0 else sep + part

        if not current:
            current = piece
        elif len(current) + len(piece) <= chunk_size:
            current += (sep if not keep_separator else "") + part if i > 0 or not keep_separator else current + piece
            # Simplified join
            current = current  # already joined above
        else:
            if current.strip():
                if len(current) > chunk_size and remaining_seps:
                    result.extend(_recursive_split(current, remaining_seps, chunk_size, keep_separator))
                else:
                    result.append(current)
            current = piece

    if current.strip():
        if len(current) > chunk_size and remaining_seps:
            result.extend(_recursive_split(current, remaining_seps, chunk_size, keep_separator))
        else:
            result.append(current)

    return result


def recursive_character_chunks(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200,
    separators: Optional[List[str]] = None,
    keep_separator: bool = True,
    **kwargs,
) -> List[ChunkItem]:
    """Split text recursively using a hierarchy of separators."""
    if not text.strip():
        return []

    seps = separators or DEFAULT_SEPARATORS

    raw_chunks = _recursive_split(text, seps, chunk_size, keep_separator)

    # Apply overlap by prepending tail of previous chunk
    if overlap > 0 and len(raw_chunks) > 1:
        overlapped: List[str] = [raw_chunks[0]]
        for i in range(1, len(raw_chunks)):
            prev = raw_chunks[i - 1]
            tail = prev[-overlap:] if len(prev) > overlap else prev
            merged = tail + raw_chunks[i]
            overlapped.append(merged)
        raw_chunks = overlapped

    # Detect which separator was used for each chunk
    sep_used: List[Optional[str]] = []
    for chunk in raw_chunks:
        detected = None
        for s in seps:
            if s and s in chunk:
                detected = s
                break
        sep_used.append(detected)

    return build_chunk_items(raw_chunks, text, overlap, sep_used)
