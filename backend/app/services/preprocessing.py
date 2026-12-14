import base64
import io
import os

import cv2
import numpy as np
from PIL import Image

SIZE = int(os.getenv("MODEL_INPUT_SIZE", "64"))


def preprocess(data: bytes):
    """Resize a grayscale wafer map; keep its 0/1/2 die values intact."""
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError("Could not decode image.")

    img = cv2.resize(img, (SIZE, SIZE), interpolation=cv2.INTER_NEAREST)
    preview = cv2.resize(img, (256, 256), interpolation=cv2.INTER_NEAREST)

    ok, png = cv2.imencode(".png", preview)
    if not ok:
        raise ValueError("Could not encode processed image.")

    x = (img.astype(np.float32) / 255.0)[None, ..., None]
    return x, png.tobytes()


def data_url(raw: bytes, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(raw).decode()


def thumbnail_url(data: bytes, max_side: int = 512) -> str:
    im = Image.open(io.BytesIO(data)).convert("RGB")
    im.thumbnail((max_side, max_side))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=82)
    return data_url(buf.getvalue(), "image/jpeg")