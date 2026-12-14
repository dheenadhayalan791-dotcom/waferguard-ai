from datetime import datetime, timedelta, timezone
from typing import List

from fastapi import APIRouter

from ..schemas.prediction import HistoryRow, PerformanceResponse, PredictionResult

router = APIRouter(tags=["history"])

_SAMPLE = [
    ("Normal", .97), ("Center", .91), ("Edge-Ring", .92),
    ("Scratch", .80), ("Donut", .86), ("Loc", .65),
    ("Near-full", .72), ("Random", .75), ("Edge-Loc", .68),
    ("Normal", .94), ("Center", .88), ("Scratch", .78),
]
_SEV = {
    "Normal": "None",
    "Center": "High",
    "Donut": "High",
    "Edge-Loc": "Medium",
    "Edge-Ring": "High",
    "Loc": "Medium",
    "Near-full": "High",
    "Random": "Medium",
    "Scratch": "High",
}

def _seed() -> List[dict]:
    now = datetime.now(timezone.utc)
    return [{"id": f"SMP-{1000 + i}", "timestamp": (now - timedelta(hours=5 * (i + 1))).isoformat(), "thumbnail": None,
             "predicted_class": c, "confidence": p, "severity": _SEV[c],
             "status": "No Defect" if c == "Normal" else "Defect Detected", "sample": True}
            for i, (c, p) in enumerate(_SAMPLE)]


_HISTORY: List[dict] = _seed()  # in-memory prototype store


def add_history(r: PredictionResult) -> None:
    _HISTORY.insert(0, {"id": r.id, "timestamp": r.timestamp, "thumbnail": r.original_image,
                        "predicted_class": r.predicted_class, "confidence": r.confidence,
                        "severity": r.severity, "status": r.status, "sample": False})
    del _HISTORY[200:]


@router.get("/history", response_model=List[HistoryRow])
def get_history():
    return _HISTORY


@router.get("/model-performance", response_model=PerformanceResponse)
def model_performance():
    return {"label": "Reported/Reference Results",
            "note": "Reference figures from the project literature. They were NOT measured by this application.",
            "results": [{"model": "KNN", "accuracy": 84.6}, {"model": "SVM", "accuracy": 89.8},
                        {"model": "Random Forest", "accuracy": 91.7}, {"model": "CNN", "accuracy": 95.2}]}
