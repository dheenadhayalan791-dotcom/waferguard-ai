"""Inference layer. predict(image_bytes) is the ONLY function routes call.
Swap in a real CNN via models/model_loader.py - the API contract stays identical."""
import hashlib
import uuid
from datetime import datetime, timezone

import numpy as np

from ..models.model_loader import CLASSES, get_model
from .preprocessing import data_url, preprocess, thumbnail_url

SEVERITY = {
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

SUMMARY = {
    "Normal": "No defect pattern identified in the wafer map.",
    "Center": "A center defect pattern was identified in the wafer map.",
    "Donut": "A donut-shaped defect pattern was identified in the wafer map.",
    "Edge-Loc": "A localized edge defect pattern was identified in the wafer map.",
    "Edge-Ring": "An edge-ring defect pattern was identified in the wafer map.",
    "Loc": "A localized defect pattern was identified in the wafer map.",
    "Near-full": "A near-full defect pattern was identified in the wafer map.",
    "Random": "A random defect pattern was identified in the wafer map.",
    "Scratch": "A scratch defect pattern was identified in the wafer map.",
}

def _demo_probs(data: bytes) -> np.ndarray:
    """Deterministic placeholder derived from the file hash. NOT a real prediction."""
    rng = np.random.RandomState(int(hashlib.sha256(data).hexdigest()[:8], 16))
    logits = rng.normal(0, 1, len(CLASSES))
    logits[rng.randint(len(CLASSES))] += 3.5
    e = np.exp(logits - logits.max())
    return e / e.sum()


def predict(data: bytes) -> dict:
    x, processed_png = preprocess(data)
    model = get_model()
    probs = _demo_probs(data) if model.demo else model.predict_proba(x)
    idx = int(np.argmax(probs))
    label = CLASSES[idx]
    summary = SUMMARY[label]
    if model.demo:
        summary += " (DEMO MODE: placeholder output, not produced by a trained model.)"
    return {
        "id": "INS-" + uuid.uuid4().hex[:8].upper(),
        "predicted_class": label,
        "confidence": round(float(probs[idx]), 4),
        "severity": SEVERITY[label],
        "status": "No Defect" if label == "Normal" else "Defect Detected",
        "probabilities": {c: round(float(p), 4) for c, p in zip(CLASSES, probs)},
        "summary": summary,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "demo_mode": model.demo,
        "model_name": model.name,
        "original_image": thumbnail_url(data),
        "processed_image": data_url(processed_png, "image/png"),
    }
