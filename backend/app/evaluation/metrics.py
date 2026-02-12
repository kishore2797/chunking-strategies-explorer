"""Chunk quality metrics calculation."""

import re
import statistics
from typing import List

from app.models.schemas import ChunkItem, ChunkMetrics


def calculate_metrics(chunks: List[ChunkItem], full_text: str) -> ChunkMetrics:
    """Calculate comprehensive quality metrics for a set of chunks."""
    if not chunks:
        return ChunkMetrics(
            total_chunks=0, mean_chunk_size=0, median_chunk_size=0,
            std_chunk_size=0, min_chunk_size=0, max_chunk_size=0,
            total_characters=0, overlap_ratio=0, sentence_completeness=0,
            paragraph_preservation=0, mid_word_splits=0, orphan_chunks=0,
            quality_score=0,
        )

    sizes = [c.char_count for c in chunks]
    total_chars = sum(sizes)
    unique_chars = len(full_text)
    overlap_ratio = max(0, (total_chars - unique_chars) / total_chars) if total_chars > 0 else 0

    # Sentence completeness
    sentence_complete = sum(
        1 for c in chunks
        if c.starts_on_sentence_boundary and c.ends_on_sentence_boundary
    )
    sentence_completeness = sentence_complete / len(chunks) if chunks else 0

    # Paragraph preservation
    paragraphs = [p.strip() for p in re.split(r'\n\s*\n', full_text) if p.strip()]
    para_preserved = 0
    for para in paragraphs:
        for c in chunks:
            if para in c.text:
                para_preserved += 1
                break
    paragraph_preservation = para_preserved / len(paragraphs) if paragraphs else 1.0

    # Mid-word splits
    mid_word = 0
    for c in chunks:
        s, e = c.start_char, c.end_char
        if s > 0 and s < len(full_text) and full_text[s - 1].isalnum() and full_text[s].isalnum():
            mid_word += 1
        if e > 0 and e < len(full_text) and full_text[e - 1].isalnum() and full_text[min(e, len(full_text) - 1)].isalnum():
            mid_word += 1

    # Orphan chunks (< 50 chars)
    orphan_chunks = sum(1 for c in chunks if c.char_count < 50)

    # Quality score (0-100)
    score = 100.0
    score -= mid_word * 3  # penalize mid-word splits
    score -= orphan_chunks * 5  # penalize tiny fragments
    score += sentence_completeness * 20  # reward sentence boundaries
    score += paragraph_preservation * 15  # reward paragraph preservation

    # Penalize high size variance
    if len(sizes) > 1:
        cv = statistics.stdev(sizes) / statistics.mean(sizes) if statistics.mean(sizes) > 0 else 0
        score -= cv * 10

    score = max(0, min(100, score))

    return ChunkMetrics(
        total_chunks=len(chunks),
        mean_chunk_size=round(statistics.mean(sizes), 1),
        median_chunk_size=round(statistics.median(sizes), 1),
        std_chunk_size=round(statistics.stdev(sizes), 1) if len(sizes) > 1 else 0,
        min_chunk_size=min(sizes),
        max_chunk_size=max(sizes),
        total_characters=total_chars,
        overlap_ratio=round(overlap_ratio, 3),
        sentence_completeness=round(sentence_completeness, 3),
        paragraph_preservation=round(paragraph_preservation, 3),
        mid_word_splits=mid_word,
        orphan_chunks=orphan_chunks,
        quality_score=round(score, 1),
    )
