# WaferGuard AI – Intelligent Semiconductor Wafer Defect Detection & Classification

## Overview
Hackathon prototype: upload a wafer image, preprocess it, classify it (Normal, Scratch, Crack, Particle Contamination, Pattern Defect, Surface Irregularity) and view results, history and a downloadable inspection report.

**Problem:** manual wafer inspection is slow and inconsistent. **Solution:** an automated image-analysis pipeline with a pluggable CNN inference layer.

> **DEMO MODE:** no trained model ships with this repo. Without `backend/models/wafer_cnn_model.h5` the API returns clearly flagged placeholder predictions (deterministic per image, `demo_mode: true`) and the UI shows a banner. Reference accuracies (KNN 84.6, SVM 89.8, RF 91.7, CNN 95.2) are labelled "Reported/Reference Results" and are not measured by this app.

## Structure
```
waferguard-ai/
├─ backend/
│  ├─ app/
│  │  ├─ main.py                 FastAPI app, CORS, /api/health
│  │  ├─ routes/prediction.py    POST /api/predict (validation)
│  │  ├─ routes/history.py       GET /api/history, /api/model-performance
│  │  ├─ services/preprocessing.py  resize, denoise, CLAHE, normalise
│  │  ├─ services/inference.py   predict(image_bytes)  <- single integration point
│  │  ├─ models/model_loader.py  loads .h5 (Keras) or .pt (TorchScript)
│  │  └─ schemas/prediction.py
│  ├─ models/                    put wafer_cnn_model.h5 here
│  ├─ requirements.txt  └ .env.example
└─ frontend/  (Vite + React + TS + Tailwind + Recharts)
   └─ src/{App.tsx, pages/, components/, charts/, services/api.ts, types.ts}
```

## Install & run
```bash
# Backend (Python 3.10+)
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                 # Windows: copy .env.example .env
uvicorn app.main:app --reload --port 8000

# Frontend (Node 18+), new terminal
cd frontend
npm install
npm run dev                                          # http://localhost:5173
```
The Vite dev server proxies `/api` to port 8000.

## API
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | `{status, demo_mode, model_name}` |
| POST | `/api/predict` | multipart field `file` (JPG/PNG, ≤ `MAX_UPLOAD_MB`). Returns class, confidence, severity, status, probabilities, summary, timestamp, original/processed images (data URLs), `demo_mode` |
| GET | `/api/history` | inspections (sample rows flagged `sample: true`, plus your own, in memory) |
| GET | `/api/model-performance` | reference accuracies |

Errors return `{"detail": "..."}` with 400/413/415/422/500. Interactive docs: http://localhost:8000/docs

## Connecting a real CNN
1. Train a model on 128×128 grayscale input with softmax output, class order: `Normal, Scratch, Crack, Particle Contamination, Pattern Defect, Surface Irregularity` (see `CLASSES` in `model_loader.py`).
2. Save as `backend/models/wafer_cnn_model.h5` (`pip install tensorflow`) or export TorchScript `.pt` and set `MODEL_PATH` in `.env` (`pip install torch`).
3. Match `MODEL_INPUT_SIZE` / channel count; adjust `preprocess()` if your training used different normalisation. Restart the backend.
4. `/api/health` now reports `demo_mode: false`; the banner disappears. The UI needs no changes.

## Testing
1. Start both servers; confirm the amber DEMO MODE banner.
2. Open `/inspect`, drag in a JPG/PNG, click **Analyze Image** → redirected to Result.
3. Try a `.gif` or a >10 MB file → error message shown.
4. Check Dashboard, History (search/filter/sort), Model Performance, Methodology; click **Generate Inspection Report**.
5. Stop the backend and reload a page → a clear "cannot reach backend" error appears.

## Future improvements
Persistent database, defect localisation (heatmaps/Grad-CAM), batch upload, auth, scikit-learn baselines trained on LBP/HOG/GLCM features, PDF reports.
