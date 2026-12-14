import os

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Request  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.responses import JSONResponse  # noqa: E402

from .models.model_loader import get_model  # noqa: E402
from .routes import history, prediction  # noqa: E402

app = FastAPI(title="WaferGuard AI API", version="1.0.0")
origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["*"])
app.include_router(prediction.router, prefix="/api")
app.include_router(history.router, prefix="/api")


@app.get("/api/health")
def health():
    m = get_model()
    return {"status": "ok", "demo_mode": m.demo, "model_name": m.name}


@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": "Internal server error."})
