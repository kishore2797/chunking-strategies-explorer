"""Retrieval simulation using sentence-transformers + ChromaDB."""

import uuid
import time
from typing import List, Dict

from app.models.schemas import ChunkItem, RetrievalHit

# Lazy-load heavy dependencies
_embedder = None
_chroma_client = None


def _get_embedder():
    global _embedder
    if _embedder is None:
        from sentence_transformers import SentenceTransformer
        _embedder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    return _embedder


def _get_chroma():
    global _chroma_client
    if _chroma_client is None:
        import chromadb
        _chroma_client = chromadb.Client()
    return _chroma_client


def simulate_retrieval(
    chunks: List[ChunkItem],
    query: str,
    top_k: int = 5,
) -> List[RetrievalHit]:
    """Embed chunks, run similarity search, return top-k hits."""
    if not chunks:
        return []

    embedder = _get_embedder()
    client = _get_chroma()

    collection_name = f"temp_{uuid.uuid4().hex[:12]}"
    collection = client.create_collection(name=collection_name)

    try:
        texts = [c.text for c in chunks]
        ids = [c.chunk_id for c in chunks]
        embeddings = embedder.encode(texts).tolist()

        collection.add(
            documents=texts,
            embeddings=embeddings,
            ids=ids,
        )

        query_embedding = embedder.encode([query]).tolist()
        results = collection.query(
            query_embeddings=query_embedding,
            n_results=min(top_k, len(chunks)),
        )

        hits: List[RetrievalHit] = []
        if results and results["ids"] and results["ids"][0]:
            for i, doc_id in enumerate(results["ids"][0]):
                chunk = next((c for c in chunks if c.chunk_id == doc_id), None)
                if chunk:
                    distance = results["distances"][0][i] if results.get("distances") else 0
                    score = max(0, 1 - distance)
                    hits.append(RetrievalHit(
                        chunk_index=chunk.chunk_index,
                        text=chunk.text,
                        score=round(score, 4),
                        start_char=chunk.start_char,
                        end_char=chunk.end_char,
                    ))

        return hits

    finally:
        client.delete_collection(name=collection_name)
