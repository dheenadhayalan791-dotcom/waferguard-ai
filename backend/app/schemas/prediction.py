from typing import Dict, List, Optional
from pydantic import BaseModel


class PredictionResult(BaseModel):
    id: str
    predicted_class: str
    confidence: float
    severity: str
    status: str
    probabilities: Dict[str, float]
    summary: str
    timestamp: str
    demo_mode: bool
    model_name: str
    original_image: str
    processed_image: str


class HistoryRow(BaseModel):
    id: str
    timestamp: str
    thumbnail: Optional[str] = None
    predicted_class: str
    confidence: float
    severity: str
    status: str
    sample: bool = False


class PerfRow(BaseModel):
    model: str
    accuracy: float


class PerformanceResponse(BaseModel):
    label: str
    note: str
    results: List[PerfRow]
