import io
import logging
import os

from fastapi import APIRouter, File, HTTPException, UploadFile
from PIL import Image

from ..schemas.prediction import PredictionResult
from ..services.inference import predict
from .history import add_history

log = logging.getLogger("waferguard")
router = APIRouter(tags=["prediction"])
MAX_BYTES = int(float(os.getenv("MAX_UPLOAD_MB", "10")) * 1024 * 1024)


@router.post("/predict", response_model=PredictionResult)
async def predict_endpoint(file: UploadFile = File(...)):
    if file.content_type not in {"image/jpeg", "image/png"}:
        raise HTTPException(415, "Only JPG, JPEG or PNG images are accepted.")
    data = await file.read(MAX_BYTES + 1)
    if not data:
        raise HTTPException(400, "The uploaded file is empty.")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, f"File too large. Maximum size is {MAX_BYTES // (1024 * 1024)} MB.")
    try:
        im = Image.open(io.BytesIO(data))
        if im.format not in ("JPEG", "PNG"):
            raise ValueError
        im.verify()
    except Exception:
        raise HTTPException(400, "The file is not a valid JPG/PNG image.")
    try:
        result = PredictionResult(**predict(data))
    except ValueError as exc:
        raise HTTPException(422, str(exc))
    except Exception:
        log.exception("Inference failed")
        raise HTTPException(500, "Inference failed. Check the server logs.")
    add_history(result)
    return result
