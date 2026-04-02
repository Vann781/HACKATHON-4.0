from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import io

from services.image_preprocessor import ImagePreprocessor
from models.classifier.issue_classifier import IssueClassifier

router = APIRouter()

classify_service = IssueClassifier()
image_processor = ImagePreprocessor()

class ClassifyRequest(BaseModel):
    description: str
    image_hashes: Optional[List[str]] = None

class ClassifyResponse(BaseModel):
    category: str
    sub_category: str
    confidence: float
    priority: str
    keywords: List[str]

CATEGORY_KEYWORDS = {
    "road": ["pothole", "road", "street", "highway", "bitumen", "asphalt", "crack", "driver", "traffic"],
    "drainage": ["drain", "sewage", "flood", "waterlogging", "clogged", "overflow"],
    "water": ["water", "pipeline", "leak", "supply", "tap", "borewell", "tanker"],
    "sanitation": ["garbage", "waste", "trash", "dustbin", "cleanliness", "litter"],
    "railway": ["rail", "train", "station", "track", "platform", "signal"],
    "electricity": ["power", "electric", "wire", "pole", "transformer", "blackout", "loadshedding"],
    "pollution": ["air", "smoke", "dust", "noise", "industrial", "vehicle emission"],
    "other": []
}

SUB_CATEGORIES = {
    "road": ["pothole", "broken_road", "no_light", "narrow_road", "no_signage", "traffic_signal"],
    "drainage": ["blocked_drain", "open_drain", "sewage_overflow", "manhole_missing"],
    "water": ["no_supply", "leakage", "contamination", "low_pressure", "tanker_needed"],
    "sanitation": ["garbage_dump", "no_collection", "illegal_dumping", "dirty_area"],
    "railway": ["track_damage", "signal_issue", "platform_issue", "cleanliness"],
    "electricity": ["power_cut", "wire_hanging", "pole_damage", "transformer_issue"],
    "pollution": ["air_pollution", "noise_pollution", "water_pollution", "illegal_burning"],
    "other": ["other"]
}

PRIORITY_THRESHOLDS = {
    "critical": ["accident", "death", "injury", "emergency", "life threatening", "bridge collapse"],
    "high": ["flood", "fire", "major", "severe", "large", "extensive"],
    "medium": [],
    "low": ["minor", "small", "cosmetic", "aesthetic"]
}

def analyze_description(description: str) -> dict:
    description_lower = description.lower()
    words = description_lower.split()
    
    best_category = "other"
    best_score = 0
    best_keywords = []
    
    for category, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in description_lower)
        if score > best_score:
            best_score = score
            best_category = category
    
    if best_score == 0:
        for word in words:
            if len(word) > 4:
                best_keywords.append(word)
        best_keywords = best_keywords[:5]
    else:
        best_keywords = [kw for kw in CATEGORY_KEYWORDS[best_category] if kw in description_lower][:5]
    
    priority = "medium"
    for level, keywords in PRIORITY_THRESHOLDS.items():
        if any(kw in description_lower for kw in keywords):
            priority = level
            break
    
    sub_category = SUB_CATEGORIES.get(best_category, ["other"])[0]
    for sub in SUB_CATEGORIES.get(best_category, []):
        if sub.replace("_", " ") in description_lower:
            sub_category = sub
            break
    
    confidence = min(0.95, 0.5 + (best_score * 0.1))
    
    return {
        "category": best_category,
        "sub_category": sub_category,
        "confidence": confidence,
        "priority": priority,
        "keywords": best_keywords
    }

@router.post("/", response_model=ClassifyResponse)
async def classify_issue(
    description: str = Form(...),
    image_0: Optional[UploadFile] = File(None),
    image_1: Optional[UploadFile] = File(None),
    image_2: Optional[UploadFile] = File(None),
    image_3: Optional[UploadFile] = File(None),
    image_4: Optional[UploadFile] = File(None)
):
    try:
        result = analyze_description(description)
        
        images = [image_0, image_1, image_2, image_3, image_4]
        for img in images:
            if img and img.size > 0:
                pass
        
        return ClassifyResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")
