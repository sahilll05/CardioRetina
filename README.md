<div align="center">

# CardioRetina AI

**Non-Invasive Cardiovascular Risk Stratification & Diabetic Retinopathy Screening from Retinal Fundus Imaging**

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.6%2B-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org)
[![React](https://img.shields.io/badge/React-19-10B981?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)

*The human retina is the only place in the body where living blood vessels can be photographed directly without surgery or blood draws.*

</div>

---

## Contents

- [Core Idea & Clinical Significance](#core-idea--clinical-significance)
- [System Architecture](#system-architecture)
- [Sequential AI Pipeline](#sequential-ai-pipeline)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Reference & Database Schema](#api-reference--database-schema)
- [Getting Started & Testing Guide](#getting-started--testing-guide)
- [Environment Variables](#environment-variables)
- [Model Weights](#model-weights)
- [Notes & License](#notes--license)

---

## Core Idea & Clinical Significance

Routine cardiovascular screening typically relies on blood lipid panels, multi-lead ECGs, or stress tests that take days and cost hundreds to thousands of dollars. **CardioRetina AI** leverages a well-established clinical principle: retinal arterioles and venules share the same embryonic origin and systemic pressure exposure as coronary and cerebral microvessels.

From **one standard retinal fundus photograph** combined with basic patient vitals (`age`, `BP`, `blood sugar`, `cholesterol`, `diabetes history`), CardioRetina outputs:

1. **Diabetic Retinopathy (DR) Grade (0–4)** — detects microaneurysms, hemorrhages, and hard exudates.
2. **Quantitative Vascular Biomarkers** — Arteriolar-to-Venular Ratio (AVR), Vessel Area Density, Tortuosity Index, and Bifurcation Branching Angle.
3. **10-Year Cardiovascular Risk Score (`LOW` / `MODERATE` / `HIGH`)** — interpretable multi-factor fusion with downloadable clinical PDF/HTML reports.

### Clinical Biomarkers Extracted

| Biomarker | Normal Range | Morphological Method | Clinical Meaning |
|---|---|---|---|
| **A/V Ratio (AVR)** | `0.65 – 0.80` | Skeletonization + Euclidean distance transform | Low AVR signals arteriolar narrowing (hypertension / atherosclerosis) |
| **Vessel Tortuosity** | `1.00 – 1.20` | Contour arc-length / chord-length ratio | Elevated curvature tracks microvascular stress & hypoxia |
| **Vessel Area Density** | `10% – 15%` | Vessel pixel area fraction | Sparse density flags ischemia; hyper-density flags neovascularization |
| **Branching Angle** | `85° – 95°` | Hough intersection on 3-neighbor bifurcations | Deviation indicates chronic hemodynamic vascular remodeling |

### Diabetic Retinopathy Severity Scale (ICDR)

- **Grade 0 (`None`)** — Routine annual screening
- **Grade 1 (`Mild NPDR`)** — 6–12 month ophthalmology follow-up
- **Grade 2 (`Moderate NPDR`)** — 3–6 month specialist monitoring
- **Grade 3 (`Severe NPDR`)** — Immediate retinal specialist referral
- **Grade 4 (`Proliferative DR`)** — Urgent clinical intervention

### Screening Turnaround Comparison

| Screening Approach | Turnaround | Invasive? | Core Output |
|---|---|---|---|
| **Traditional Workup** (lipid labs, ECG, stress test) | Days to weeks | Yes | Systemic markers only |
| **CardioRetina AI** | **< 60 seconds** (`~2s GPU` / `~15s CPU`) | **No** (single photo) | DR grade + retinal biomarkers + CVD risk |

---

## System Architecture

CardioRetina supports **zero-login local clinical sessions** via browser `sessionStorage` alongside an optional PostgreSQL schema, cleanly separating the interactive React UI from sequential PyTorch ML execution:

```text
┌───────────────────────────────────────────────────────────────────┐
│  FRONTEND  (React 19 · TypeScript · Tailwind · Vite)              │
│  • Interactive 5-Stage Pipeline Showcase (/ & /dashboard)         │
│  • Zero-Login Session Store (sessionStorage cohort, visits, PDFs) │
│  • New Retinal Intake Wizard (/analysis/new)                      │
└─────────────────────────────────┬─────────────────────────────────┘
                                  │  REST multipart/form-data
                                  ▼
┌───────────────────────────────────────────────────────────────────┐
│  BACKEND  (FastAPI · Uvicorn)                                     │
│  POST /api/v1/analysis/stateless  (DB-free direct inference)      │
│  /api/v1/patients · /api/v1/visits · /api/v1/analysis/start       │
└─────────────────────────────────┬─────────────────────────────────┘
                                  │  Sequential Lazy Execution
                                  ▼
┌───────────────────────────────────────────────────────────────────┐
│  SEQUENTIAL ML ENGINE  (PyTorch 2.6 + OpenCV + SciPy)             │
│  Stage 1: Quality Gate ──► Stage 2: Vessel Seg ──► Stage 3: A/V   │
│  ──► OpenCV Biomarkers ──► Stage 4: DR Screen ──► Risk Fusion     │
└───────────────────────────────────────────────────────────────────┘
```

---

## Sequential AI Pipeline

Each uploaded fundus scan passes through **7 sequential stages**, loading and releasing each PyTorch model one at a time:

```text
Fundus Scan In
   │
   ▼  Step 1 · Quality Gate (MobileNetV3-Small · 224×224)
   │           Rejects blurry, occluded, or underexposed images immediately
   │
   ▼  Step 2 · Vessel Segmentation (U-Net++ Nested Skip · 512×512)
   │           Produces crisp binary retinal vascular mask
   │
   ▼  Step 3 · Artery / Vein Classification (3-Class U-Net++ Focal · 512×512)
   │           Separates crimson arteries from cyan veins via vessel mask fusion
   │
   ▼  Step 4 · Vascular Biomarker Extraction (OpenCV + scikit-image + SciPy)
   │           Computes AVR, Vessel Density, Tortuosity, and Branching Angle
   │
   ▼  Step 5 · Diabetic Retinopathy Grading (EfficientNet-B3 · 300×300)
   │           Outputs ICDR Grade 0–4 and calibrated class probabilities
   │
   ▼  Step 6 · Cardiovascular Risk Engine
   │           Fuses retinal biomarkers + DR grade + vitals → LOW / MODERATE / HIGH
   │
   ▼  Step 7 · Diagnostic Mask & Report Payload
               Returns inline base64 vessel & A/V overlays (or PDF via ReportLab)
```

### Model Validation Benchmarks

| Stage | Model & Architecture | Input Size | Validation Performance | Dataset | Weight File |
|---|---|---|---|---|---|
| **01 Quality** | MobileNetV3-Small (2-class) | `224 × 224` | **96.2% Accuracy** | DDR & EyePACS split | `quality_net.pth` (`~4 MB`) |
| **02 Vessel** | U-Net++ (`32→512` filters) | `512 × 512` | **82.4% Dice** · **70.1% IoU** | DRIVE, STARE, CHASE_DB1, HRF | `vessel_seg.pth` (`~35 MB`) |
| **03 A/V Map** | 3-Class U-Net++ (Focal Loss) | `512 × 512` | **88.7% Accuracy** · **68.3% mIoU** | Fundus-AVSeg & LES-AV | `av_classify.pth` (`~35 MB`) |
| **04 DR Screen** | EfficientNet-B3 (5-class) | `300 × 300` | **91.64% Accuracy** · **0.892 QWK** | APTOS 2019 + Messidor-2 (`3,662` scans) | `disease_screen.pth` (`~43 MB`) |

### Low-Memory Runtime Design (`< 350 MB` Peak CPU RAM)

- **`torch.set_num_threads(1)`**: Eliminates OpenMP/MKL multi-core workspace duplication (`~200 MB` saved).
- **Sequential Model Lifecycle**: Models load on demand per stage and call `del` + `gc.collect()` immediately afterward.
- **OS Heap Trimming (`malloc_trim(0)`)**: Reclaims freed arena pages on Linux containers cleanly.
- **`torch.inference_mode()`**: Strips autograd graph tracking with **full FP32 precision** (zero quantization loss).

### Risk Scoring Formula

| Factor | Condition | Points |
|---|---|---|
| Retinal Biomarkers | `AVR < 0.65` (+2) · `Tortuosity > 1.2` (+2) · `Density < 0.05` (+1) | Up to `5` |
| DR Severity | `DR Grade >= 2` (+3) · `DR Grade == 1` (+1) | Up to `3` |
| Clinical Vitals | `BP systolic > 140` (+2) · `Sugar > 140` (+2) · `Cholesterol > 200` (+1) · `Age > 60` (+1) · `Diabetes` (+2) | Up to `8` |

> **Risk Tiers:** `0–2` = **LOW RISK** · `3–6` = **MODERATE RISK** · `7+` = **HIGH RISK**

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend & ML** | Python 3.10+, FastAPI, Uvicorn, PyTorch 2.6+, TorchVision, OpenCV, scikit-image, SciPy, NumPy, Pillow, ReportLab |
| **Optional Persistence** | PostgreSQL 14+, SQLAlchemy 2.0 (asyncpg), Alembic, Redis 7 / Celery |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 3.4, Radix UI / shadcn, Framer Motion, Zustand (`sessionStorage`), Axios, Recharts |

---

## Project Structure

```text
cardioretina-main/
├── backend/
│   ├── requirements.txt
│   ├── alembic/                    # Optional DB migrations
│   ├── app/
│   │   ├── main.py                 # FastAPI entrypoint, single-thread PyTorch setup
│   │   ├── config.py               # Settings loaded from .env / environment
│   │   ├── api/v1/analysis.py      # POST /stateless, POST /start, GET /{job_id}
│   │   ├── models/                 # SQLAlchemy ORM models (patients, visits, analyses)
│   │   └── services/               # PDF & diagnostic utilities
│   └── ml/
│       ├── pipeline/main_pipeline.py
│       ├── models/{quality,vessel,av,disease}/
│       ├── features/biomarkers.py
│       ├── risk/risk_engine.py
│       └── weights/                # Local .pth files (gitignored)
└── frontend/
    ├── package.json
    ├── public/pipeline/            # Stage preview frames used in interactive UI showcase
    └── src/
        ├── App.tsx                 # Open workstation routes (zero login)
        ├── tokens.css              # Dark Monitor & Clinical Light design tokens
        ├── config/api.ts           # VITE_API_URL client config
        ├── hooks/useAnalysis.ts    # Calls POST /api/v1/analysis/stateless
        ├── store/sessionDataStore.ts
        ├── components/pipeline/    # Interactive 5-stage animated retinal showcase
        └── pages/                  # Landing, Dashboard, Patients, Analysis, Reports, Settings
```

---

## API Reference & Database Schema

Base URL: `http://127.0.0.1:8000/api/v1` (Swagger UI at `http://127.0.0.1:8000/docs`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` *(root)* | Backend health check (`{"status":"healthy"}`) |
| `POST` | `/analysis/stateless` | **Primary local endpoint:** runs 4-stage pipeline without DB/login & returns base64 masks |
| `POST` | `/analysis/start` | Persistent job submission (requires PostgreSQL) |
| `GET` | `/analysis/{job_id}` | Retrieve persisted analysis results |
| `CRUD` | `/patients/`, `/visits/` | Optional DB-backed cohort management endpoints |

### Optional Database Tables

- **`patients`**: `id`, `patient_id`, `name`, `age`, `gender`, `diabetes_history`, `hypertension`, timestamps
- **`visits`**: `id`, `visit_id`, `patient_id` (FK), `bp_systolic`, `bp_diastolic`, `blood_sugar`, `cholesterol`, `hba1c`, `visit_date`
- **`analyses`**: `id`, `job_id`, `visit_id` (FK), `status`, `quality_score`, `av_ratio`, `vessel_density`, `tortuosity`, `branching_angle`, `dr_grade`, `risk_level`, `report_path`

---

## Getting Started & Testing Guide

> **Zero-login workflow:** Patient records, clinical visits, and completed analysis reports persist locally in browser `sessionStorage`. You do **not** need PostgreSQL or Redis running to test the full UI and all 4 PyTorch models.

### Prerequisites

- **Python 3.10+** (tested on Python 3.11)
- **Node.js 18+** & `npm`
- **4 `.pth` weight files** placed in `backend/ml/weights/` (see [Model Weights](#model-weights))

### Terminal 1 — Start the Backend (`http://127.0.0.1:8000`)

```bash
git clone https://github.com/sahilll05/CardioRetina.git
cd CardioRetina/backend
```

Create and activate a virtual environment:

```powershell
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
```
```bash
# Linux / macOS
python3 -m venv venv
source venv/bin/activate
```

Install dependencies and launch FastAPI from inside `backend/` *(required so relative `./ml/weights` resolves)*:

```powershell
# Windows (PowerShell)
pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
```bash
# Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

*(If PostgreSQL is not running locally, the server prints `[WARN] Database unavailable — running in stateless ML inference mode` and handles `/api/v1/analysis/stateless` normally.)*

### Terminal 2 — Start the Frontend (`http://localhost:5173`)

Open a second terminal inside `CardioRetina/`:

```powershell
# Windows (PowerShell)
cd frontend
npm install
Set-Content -Path .env.local -Value "VITE_API_URL=http://127.0.0.1:8000"
npm run dev
```
```bash
# Linux / macOS
cd frontend
npm install
printf "VITE_API_URL=http://127.0.0.1:8000\n" > .env.local
npm run dev
```

*(Alternatively, run `npm --prefix frontend run dev` directly from the repository root once `.env.local` exists.)*

### End-to-End Testing Checklist

1. **Check Backend Health:**
   ```powershell
   # Windows PowerShell
   Invoke-RestMethod -Uri "http://127.0.0.1:8000/health"
   ```
   ```bash
   # Linux / macOS
   curl http://127.0.0.1:8000/health
   ```
   Expected JSON: `{"status":"healthy"}`

2. **Run a Full Retinal Scan in the Browser:**
   - Open **`http://localhost:5173/analysis/new`**.
   - Select sample patient (`PAT-1042`, `PAT-1087`, or `PAT-1124`) or add a new patient and visit.
   - Upload a `.jpg` or `.png` retinal fundus scan and click **Execute Retinal Analysis**.
   - Verify interactive vessel/A-V split overlays, biomarkers, DR grade (`0–4`), cardiovascular risk score, and downloadable reports in `/reports`.

3. **Verify Production Build:**
   ```bash
   npm --prefix frontend run build
   ```

---

## Environment Variables

### Frontend (`frontend/.env.local`, gitignored)

```env
VITE_API_URL=http://127.0.0.1:8000
```

### Backend (`backend/.env`, optional for stateless mode)

Copy `backend/.env.example` to `backend/.env` only if overriding defaults or connecting PostgreSQL:

```env
DATABASE_URL=postgresql+asyncpg://postgres:yourpassword@localhost:5432/cardioretina
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=change-this-in-production
MODEL_WEIGHTS_PATH=./ml/weights
UPLOAD_DIR=./uploads
REPORT_DIR=./reports
HOST=0.0.0.0
PORT=8000
```

---

## Model Weights

The four trained `.pth` weight files (`~117 MB` total) are excluded from Git tracking via `.gitignore`. Place them in `backend/ml/weights/`:

| File | Approx. Size | Architecture |
|---|---|---|
| `quality_net.pth` | `4 MB` | MobileNetV3-Small (2-class quality gate) |
| `vessel_seg.pth` | `35 MB` | U-Net++ Nested Skip (binary vessel segmentation) |
| `av_classify.pth` | `35 MB` | 3-Class U-Net++ Focal (artery / vein classification) |
| `disease_screen.pth` | `43 MB` | EfficientNet-B3 (5-class ICDR retinopathy grading) |

---

## Notes & License

- **Clinical Disclaimer:** Intended strictly for research and clinical decision support — not autonomous medical diagnosis.
- **Deployment Architecture:** The frontend deploys standalone to Vercel with pre-loaded showcase data and browser `sessionStorage`. Running inference on custom uploads requires connecting `VITE_API_URL` to a backend instance holding the `.pth` model weights.
- **License:** Proprietary — Intellectual property of **Sahil Powar**. No duplication, modification, or redistribution without explicit permission.

<div align="center">

**Developed by Sahil Powar** · FastAPI · PyTorch · React

</div>
