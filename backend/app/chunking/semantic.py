"""Semantic chunking strategies — sentence-based and paragraph-based."""

import re
from typing import List
from app.chunking.base import build_chunk_items
from app.models.schemas import ChunkItem

def _split_sentences(text: str) -> List[str]:
    """Split text into sentences using NLTK if available, else regex."""
    try:
        from nltk.tokenize import sent_tokenize
        return sent_tokenize(text)
    except Exception:
        pass
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]


def _split_paragraphs(text: str) -> List[str]:
    """Split text into paragraphs on double newlines."""
    return [p.strip() for p in re.split(r'\n\s*\n', text) if p.strip()]


def semantic_sentence_chunks(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200,
    min_chunk_size: int = 100,
    **kwargs,
) -> List[ChunkItem]:
    """Chunk by accumulating sentences up to chunk_size, with sentence overlap."""
    if not text.strip():
        return []

    sentences = _split_sentences(text)
    if not sentences:
        return build_chunk_items([text], text, 0)

    raw_chunks: List[str] = []
    current_sentences: List[str] = []
    current_len = 0

    overlap_sentences = max(1, overlap // 80) if overlap > 0 else 0

    for sent in sentences:
        if current_len + len(sent) > chunk_size and current_sentences:
            raw_chunks.append(" ".join(current_sentences))
            # Keep trailing sentences for overlap
            if overlap_sentences > 0 and len(current_sentences) > overlap_sentences:
                current_sentences = current_sentences[-overlap_sentences:]
                current_len = sum(len(s) for s in current_sentences) + len(current_sentences) - 1
            else:
                current_sentences = []
                current_len = 0

        current_sentences.append(sent)
        current_len += len(sent) + 1

    if current_sentences:
        chunk_text = " ".join(current_sentences)
        if raw_chunks and len(chunk_text) < min_chunk_size:
            raw_chunks[-1] = raw_chunks[-1] + " " + chunk_text
        else:
            raw_chunks.append(chunk_text)

    seps = ["." for _ in raw_chunks]
    return build_chunk_items(raw_chunks, text, overlap, seps)


def semantic_paragraph_chunks(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200,
    min_chunk_size: int = 100,
    **kwargs,
) -> List[ChunkItem]:
    """Chunk by accumulating paragraphs up to chunk_size."""
    if not text.strip():
        return []

    paragraphs = _split_paragraphs(text)
    if not paragraphs:
        return build_chunk_items([text], text, 0)

    raw_chunks: List[str] = []
    current_parts: List[str] = []
    current_len = 0

    for para in paragraphs:
        if current_len + len(para) > chunk_size and current_parts:
            raw_chunks.append("\n\n".join(current_parts))
            # Overlap: keep last paragraph
            if overlap > 0 and current_parts:
                current_parts = [current_parts[-1]]
                current_len = len(current_parts[0])
            else:
                current_parts = []
                current_len = 0

        current_parts.append(para)
        current_len += len(para) + 2

    if current_parts:
        chunk_text = "\n\n".join(current_parts)
        if raw_chunks and len(chunk_text) < min_chunk_size:
            raw_chunks[-1] = raw_chunks[-1] + "\n\n" + chunk_text
        else:
            raw_chunks.append(chunk_text)

    seps = ["\n\n" for _ in raw_chunks]
    return build_chunk_items(raw_chunks, text, overlap, seps)
