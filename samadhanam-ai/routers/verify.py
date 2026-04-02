from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import hashlib

router = APIRouter()

known_hashes = set()

class VerifyRequest(BaseModel):
    hashes: List[str]
    images: List[str] = []

class VerifyResponse(BaseModel):
    is_authentic: bool
    is_duplicate: bool
    confidence: float
    flags: List[str]

@router.post("/", response_model=VerifyResponse)
async def verify_media(request: VerifyRequest):
    try:
        flags = []
        
        duplicate_hashes = set(request.hashes) & known_hashes
        if duplicate_hashes:
            flags.append("duplicate_content_detected")
        
        for hash_val in request.hashes:
            known_hashes.add(hash_val)
        
        is_duplicate = len(duplicate_hashes) > 0
        
        is_authentic = True
        if len(request.hashes) != len(set(request.hashes)):
            flags.append("internal_duplicate")
            is_authentic = False
        
        confidence = 0.95 if is_authentic else 0.7
        
        return VerifyResponse(
            is_authentic=is_authentic,
            is_duplicate=is_duplicate,
            confidence=confidence,
            flags=flags
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Verification failed: {str(e)}")

class FakeDetectionRequest(BaseModel):
    image_data: str
    description: str
    location: Dict[str, float]

class FakeDetectionResponse(BaseModel):
    is_fake: bool
    confidence: float
    reasons: List[str]
    warnings: List[str]

@router.post("/fake-detection", response_model=FakeDetectionResponse)
async def detect_fake_report(request: FakeDetectionRequest):
    reasons = []
    warnings = []
    
    desc_lower = request.description.lower()
    
    suspicious_phrases = [
        "this is not", "fake", "testing", "sample", "example",
        "random photo", "old photo", "from internet"
    ]
    
    for phrase in suspicious_phrases:
        if phrase in desc_lower:
            reasons.append(f"Suspicious phrase detected: {phrase}")
    
    if abs(request.location.get("latitude", 0)) < 0.1 and abs(request.location.get("longitude", 0)) < 0.1:
        warnings.append("Location appears to be at origin (0,0)")
    
    is_fake = len(reasons) > 1
    
    return FakeDetectionResponse(
        is_fake=is_fake,
        confidence=0.8 if is_fake else 0.95,
        reasons=reasons,
        warnings=warnings
    )
