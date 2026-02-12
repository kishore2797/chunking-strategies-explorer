"""Load built-in sample documents."""

import os
from typing import List, Optional
from app.models.schemas import SampleDocument, SampleDocumentFull

_SAMPLES_DIR = os.path.join(os.path.dirname(__file__), "documents")

_CATALOG = [
    {
        "id": "wikipedia_article",
        "title": "Artificial Intelligence — Wikipedia",
        "description": "Structured article with headings, paragraphs, and subsections about AI, ML, and deep learning.",
        "category": "encyclopedia",
        "file": "wikipedia_article.txt",
    },
    {
        "id": "legal_contract",
        "title": "Software License Agreement",
        "description": "Formal legal contract with numbered clauses, definitions, and long sentences.",
        "category": "legal",
        "file": "legal_contract.txt",
    },
    {
        "id": "technical_docs",
        "title": "Getting Started with FastAPI",
        "description": "Technical documentation with code blocks, short paragraphs, and mixed formatting.",
        "category": "technical",
        "file": "technical_docs.md",
    },
    {
        "id": "news_article",
        "title": "Global Climate Summit Agreement",
        "description": "News article with short paragraphs, quotes, sub-headings, and datelines.",
        "category": "news",
        "file": "news_article.txt",
    },
    {
        "id": "academic_abstract",
        "title": "Attention Mechanisms in Neural Networks",
        "description": "Academic paper with dense prose, citations, technical terms, and references.",
        "category": "academic",
        "file": "academic_abstract.txt",
    },
]


def _read_file(filename: str) -> str:
    path = os.path.join(_SAMPLES_DIR, filename)
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def list_samples() -> List[SampleDocument]:
    results = []
    for entry in _CATALOG:
        text = _read_file(entry["file"])
        results.append(SampleDocument(
            id=entry["id"],
            title=entry["title"],
            description=entry["description"],
            word_count=len(text.split()),
            char_count=len(text),
            category=entry["category"],
        ))
    return results


def get_sample(sample_id: str) -> Optional[SampleDocumentFull]:
    for entry in _CATALOG:
        if entry["id"] == sample_id:
            text = _read_file(entry["file"])
            return SampleDocumentFull(
                id=entry["id"],
                title=entry["title"],
                description=entry["description"],
                word_count=len(text.split()),
                char_count=len(text),
                category=entry["category"],
                text=text,
            )
    return None
