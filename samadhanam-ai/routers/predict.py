from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import random

router = APIRouter()

class Hotspot(BaseModel):
    coordinates: Dict[str, float]
    category: str
    predicted_count: int
    risk_level: str
    reason: str
    historical_pattern: str

class PredictionResponse(BaseModel):
    hotspots: List[Hotspot]
    period: str
    district: str
    state: str
    generated_at: str

SEASONAL_PATTERNS = {
    "monsoon": {
        "drainage": 2.5,
        "road": 1.8,
        "water": 0.8,
        "pollution": 0.5
    },
    "summer": {
        "water": 2.5,
        "electricity": 2.0,
        "pollution": 1.5,
        "road": 0.8
    },
    "winter": {
        "pollution": 2.5,
        "road": 1.2,
        "water": 0.7
    }
}

KNOWN_HOTSPOTS = {
    "delhi": [
        {"coordinates": {"lat": 28.6139, "lon": 77.2090}, "category": "pollution", "risk": "high"},
        {"coordinates": {"lat": 28.6280, "lon": 77.2195}, "category": "road", "risk": "medium"},
    ],
    "mumbai": [
        {"coordinates": {"lat": 19.0760, "lon": 72.8777}, "category": "drainage", "risk": "high"},
    ],
    "bangalore": [
        {"coordinates": {"lat": 12.9716, "lon": 77.5946}, "category": "road", "risk": "medium"},
    ],
    "gurgaon": [
        {"coordinates": {"lat": 28.4595, "lon": 77.0264}, "category": "drainage", "risk": "high"},
    ]
}

def get_season() -> str:
    month = datetime.now().month
    if month in [6, 7, 8, 9]:
        return "monsoon"
    elif month in [3, 4, 5]:
        return "summer"
    else:
        return "winter"

def generate_hotspots(district: str, state: str, period: str) -> List[Hotspot]:
    season = get_season()
    season_multipliers = SEASONAL_PATTERNS.get(season, {})
    
    hotspots = []
    
    base_locations = KNOWN_HOTSPOTS.get(district.lower(), [
        {"coordinates": {"lat": 28.5 + random.random(), "lon": 77.0 + random.random()}, "category": "road", "risk": "medium"}
    ])
    
    for location in base_locations:
        category = location["category"]
        base_count = random.randint(10, 50)
        multiplier = season_multipliers.get(category, 1.0)
        
        hotspots.append(Hotspot(
            coordinates={
                "latitude": location["coordinates"]["lat"],
                "longitude": location["coordinates"]["lon"]
            },
            category=category,
            predicted_count=int(base_count * multiplier),
            risk_level=location["risk"],
            reason=f"Historical pattern + seasonal factor ({season})",
            historical_pattern=f"{category} incidents increase by {int((multiplier-1)*100)}% during {season}"
        ))
    
    return hotspots

@router.get("/", response_model=PredictionResponse)
async def get_predictions(
    district: str = Query(..., description="District name"),
    state: str = Query(..., description="State name"),
    period: str = Query("monthly", description="Prediction period (weekly, monthly, quarterly)")
):
    try:
        hotspots = generate_hotspots(district, state, period)
        
        return PredictionResponse(
            hotspots=hotspots,
            period=period,
            district=district,
            state=state,
            generated_at=datetime.now().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@router.get("/alert")
async def get_proactive_alerts(
    district: str = Query(...),
    state: str = Query(...)
):
    season = get_season()
    alerts = []
    
    if season == "monsoon":
        alerts.append({
            "type": "warning",
            "category": "drainage",
            "message": "Heavy rainfall expected. Drainage systems may be overwhelmed.",
            "action": "Clear all drainage outlets and ensure pumps are functional."
        })
        alerts.append({
            "type": "info",
            "category": "road",
            "message": "Pothole formation risk is high during monsoon.",
            "action": "Conduct preventive road maintenance in low-lying areas."
        })
    elif season == "summer":
        alerts.append({
            "type": "critical",
            "category": "water",
            "message": "Water demand expected to surge by 30%.",
            "action": "Ensure adequate water supply and tanker arrangements."
        })
        alerts.append({
            "type": "warning",
            "category": "electricity",
            "message": "Power demand peak expected.",
            "action": "Prepare for increased load and potential outages."
        })
    
    return {
        "alerts": alerts,
        "district": district,
        "state": state,
        "season": season,
        "generated_at": datetime.now().isoformat()
    }
