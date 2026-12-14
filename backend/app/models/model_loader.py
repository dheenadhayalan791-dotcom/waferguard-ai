"""Model loading. Drop a trained model at backend/models/wafer_cnn_model.h5
(Keras) or a TorchScript .pt file and set MODEL_PATH. No code change needed."""
import os
from functools import lru_cache
from typing import Any, Optional

import numpy as np

CLASSES = ["Normal", "Center", "Donut", "Edge-Loc", "Edge-Ring", "Loc", "Near-full", "Random", "Scratch"]

class ModelHandle:
    def __init__(self, name: str, demo: bool, backend: Any = None, kind: Optional[str] = None):
        self.name, self.demo, self.backend, self.kind = name, demo, backend, kind

    def predict_proba(self, x: np.ndarray) -> np.ndarray:
        """x: float32 (1, H, W, 1) in [0, 1]. Returns softmax vector ordered as CLASSES."""
        if self.kind == "keras":
            return np.asarray(self.backend.predict(x, verbose=0))[0]
        if self.kind == "torch":
            import torch
            with torch.no_grad():
                out = self.backend(torch.from_numpy(x).permute(0, 3, 1, 2))
                return torch.softmax(out, dim=1).numpy()[0]
        raise RuntimeError("DEMO MODE: no trained model is loaded.")


@lru_cache(maxsize=1)
def get_model() -> ModelHandle:
    path = os.getenv("MODEL_PATH", "models/wafer_cnn_model.h5")
    if os.path.isfile(path):
        try:
            if path.endswith((".h5", ".keras")):
                import tensorflow as tf
                return ModelHandle(os.path.basename(path), False, tf.keras.models.load_model(path), "keras")
            if path.endswith((".pt", ".pth")):
                import torch
                m = torch.jit.load(path)
                m.eval()
                return ModelHandle(os.path.basename(path), False, m, "torch")
        except Exception as exc:  # fall back to demo, never crash the API
            print(f"[WaferGuard] Could not load model '{path}': {exc}. Using DEMO MODE.")
    return ModelHandle("demo-heuristic (not a trained model)", True)
