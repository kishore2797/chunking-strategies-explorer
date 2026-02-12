"""Pydantic models for API requests and responses."""

from pydantic import BaseModel, Field
from typing import Optional, List


# ── Request schemas ──────────────────────────────────────────────────────────

class ChunkConfig(BaseModel):
    chunk_size: int = Field(default=1000, ge=100, le=5000)
    overlap: int = Field(default=200, ge=0)
    separators: Optional[List[str]] = None
    keep_separator: bool = True
    min_chunk_size: int = Field(default=100, ge=0)


class ChunkRequest(BaseModel):
    text: str = Field(..., min_length=50, max_length=500_000)
    strategy: str = Field(..., pattern="^(fixed|semantic_sentence|semantic_paragraph|recursive)$")
    config: ChunkConfig = Field(default_factory=ChunkConfig)


class CompareRequest(BaseModel):
    text: str = Field(..., min_length=50, max_length=500_000)
    strategies: List[dict] = Field(
        ...,
        min_length=1,
        max_length=4,
        description="List of {strategy, config} objects",
    )


class OverlapCompareRequest(BaseModel):
    text: str = Field(..., min_length=50, max_length=500_000)
    strategy: str = Field(..., pattern="^(fixed|semantic_sentence|semantic_paragraph|recursive)$")
    base_config: ChunkConfig = Field(default_factory=ChunkConfig)
    overlaps: List[int] = Field(default=[0, 100, 200], max_length=5)


class RetrievalRequest(BaseModel):
    text: str = Field(..., min_length=50, max_length=500_000)
    query: str = Field(..., min_length=3, max_length=1000)
    strategies: List[dict] = Field(..., min_length=1, max_length=4)
    top_k: int = Field(default=5, ge=1, le=20)


# ── Response schemas ─────────────────────────────────────────────────────────

class ChunkItem(BaseModel):
    chunk_id: str
    chunk_index: int
    text: str
    char_count: int
    word_count: int
    token_estimate: int
    start_char: int
    end_char: int
    position_in_document: float
    separator_used: Optional[str] = None
    overlap_with_previous: int = 0
    overlap_with_next: int = 0
    starts_on_sentence_boundary: bool = False
    ends_on_sentence_boundary: bool = False


class ChunkMetrics(BaseModel):
    total_chunks: int
    mean_chunk_size: float
    median_chunk_size: float
    std_chunk_size: float
    min_chunk_size: int
    max_chunk_size: int
    total_characters: int
    overlap_ratio: float
    sentence_completeness: float
    paragraph_preservation: float
    mid_word_splits: int
    orphan_chunks: int
    quality_score: float


class ChunkResult(BaseModel):
    strategy: str
    config: dict
    chunks: List[ChunkItem]
    metrics: ChunkMetrics
    processing_time_ms: float


class CompareResponse(BaseModel):
    results: List[ChunkResult]
    document_stats: dict


class RetrievalHit(BaseModel):
    chunk_index: int
    text: str
    score: float
    start_char: int
    end_char: int


class RetrievalStrategyResult(BaseModel):
    strategy: str
    hits: List[RetrievalHit]


class RetrievalResponse(BaseModel):
    query: str
    results: List[RetrievalStrategyResult]
    processing_time_ms: float


class SampleDocument(BaseModel):
    id: str
    title: str
    description: str
    word_count: int
    char_count: int
    category: str


class SampleDocumentFull(SampleDocument):
    text: str


class HealthResponse(BaseModel):
    status: str
    nltk_available: bool
    embedding_model: str
    strategies: List[str]
