"""Sample documents API routes."""

from typing import List
from fastapi import APIRouter, HTTPException

from app.models.schemas import SampleDocument, SampleDocumentFull
from app.samples.loader import list_samples, get_sample

router = APIRouter()


@router.get("/samples", response_model=List[SampleDocument])
async def get_samples():
    """List available sample documents."""
    return list_samples()


@router.get("/samples/{sample_id}", response_model=SampleDocumentFull)
async def get_sample_by_id(sample_id: str):
    """Get a sample document by ID."""
    doc = get_sample(sample_id)
    if not doc:
        raise HTTPException(status_code=404, detail=f"Sample '{sample_id}' not found")
    return doc
