"""Base chunker interface and shared utilities."""

import re
import uuid
from typing import List, Optional, Tuple

from app.models.schemas import ChunkItem


def _is_sentence_boundary(text: str, pos: int) -> bool:
    """Check if position is at a sentence boundary."""
    if pos <= 0 or pos >= len(text):
        return True
    before = text[max(0, pos - 3):pos].rstrip()
    return bool(before) and before[-1] in ".!?…"


def _estimate_tokens(text: str) -> int:
    return max(1, len(text) // 4)


def build_chunk_items(
    texts: List[str],
    full_text: str,
    overlap: int,
    separators_used: Optional[List[Optional[str]]] = None,
) -> List[ChunkItem]:
    """Convert raw text chunks into ChunkItem objects with metadata."""
    items: List[ChunkItem] = []
    search_from = 0

    for i, text in enumerate(texts):
        start = full_text.find(text[:80], search_from)
        if start == -1:
            start = search_from
        end = start + len(text)
        search_from = max(search_from + 1, start + len(text) - overlap - 10)

        sep_used = None
        if separators_used and i < len(separators_used):
            sep_used = separators_used[i]

        overlap_prev = 0
        overlap_next = 0
        if i > 0 and overlap > 0:
            prev_text = texts[i - 1]
            shared = _compute_overlap(prev_text, text)
            overlap_prev = len(shared)
        if i < len(texts) - 1 and overlap > 0:
            next_text = texts[i + 1]
            shared = _compute_overlap(text, next_text)
            overlap_next = len(shared)

        items.append(ChunkItem(
            chunk_id=str(uuid.uuid4()),
            chunk_index=i,
            text=text,
            char_count=len(text),
            word_count=len(text.split()),
            token_estimate=_estimate_tokens(text),
            start_char=start,
            end_char=end,
            position_in_document=start / max(1, len(full_text)),
            separator_used=sep_used,
            overlap_with_previous=overlap_prev,
            overlap_with_next=overlap_next,
            starts_on_sentence_boundary=_is_sentence_boundary(full_text, start),
            ends_on_sentence_boundary=_is_sentence_boundary(full_text, end),
        ))

    return items


def _compute_overlap(prev: str, curr: str) -> str:
    """Find the overlapping suffix of prev that is a prefix of curr."""
    max_check = min(len(prev), len(curr), 1000)
    for length in range(max_check, 0, -1):
        if prev[-length:] == curr[:length]:
            return prev[-length:]
    return ""
