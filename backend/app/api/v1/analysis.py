from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.rbac import get_rls_db, get_current_user
from app.models.user import User
from app.models.visit import Visit
from app.models.analysis import Analysis
from app.schemas.analysis import AnalysisResponse, AnalysisResult
from app.tasks.analysis_task import run_analysis_pipeline
from app.config import settings
import asyncio
import base64
import uuid
import os
import shutil
from datetime import datetime

router = APIRouter()

@router.get("/", response_model=list)
async def list_analyses(
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_rls_db)
):
    """List all analyses, ordered by most recent first"""
    result = await db.execute(
        select(Analysis).order_by(Analysis.created_at.desc()).limit(limit)
    )
    analyses = result.scalars().all()
    return [
        {
            "id": a.id,
            "job_id": a.job_id,
            "visit_id": a.visit_id,
            "status": a.status,
            "quality_score": a.quality_score,
            "av_ratio": a.av_ratio,
            "dr_grade": a.dr_grade,
            "risk_level": a.risk_level,
            "risk_confidence": a.risk_confidence,
            "report_path": f"/reports/{os.path.basename(a.report_path)}" if a.report_path else None,
            "started_at": a.started_at.isoformat() if a.started_at else None,
            "completed_at": a.completed_at.isoformat() if a.completed_at else None,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in analyses
    ]

@router.post("/start", response_model=dict)
async def start_analysis(
    patient_id: str = Form(...),
    visit_id: str = Form(...),
    age: int = Form(...),
    bp_systolic: float = Form(None),
    bp_diastolic: float = Form(None),
    blood_sugar: float = Form(None),
    cholesterol: float = Form(None),
    diabetes_history: bool = Form(False),
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_rls_db)
):
    """Start analysis job"""
    
    # Validate visit
    result = await db.execute(select(Visit).where(Visit.visit_id == visit_id))
    visit = result.scalar_one_or_none()
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found")
    
    # Generate job ID
    job_id = f"JOB-{uuid.uuid4().hex[:12].upper()}"
    
    # Save uploaded image
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    image_filename = f"{job_id}_{image.filename}"
    image_path = os.path.join(settings.UPLOAD_DIR, image_filename)
    
    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    # Create analysis record
    analysis = Analysis(
        job_id=job_id,
        visit_id=visit.id,
        image_path=image_path,
        status="pending",
        started_at=datetime.utcnow()
    )
    db.add(analysis)
    await db.commit()
    await db.refresh(analysis)
    
    # Prepare clinical data
    clinical_data = {
        "age": age,
        "bp_systolic": bp_systolic,
        "bp_diastolic": bp_diastolic,
        "blood_sugar": blood_sugar,
        "cholesterol": cholesterol,
        "diabetes_history": diabetes_history
    }
    
    # Start async analysis
    run_analysis_pipeline.delay(job_id, image_path, clinical_data)
    
    return {
        "job_id": job_id,
        "status": "processing"
    }

@router.get("/{job_id}", response_model=AnalysisResponse)
async def get_analysis_result(
    job_id: str, 
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_rls_db)
):
    """Get analysis result"""
    
    result = await db.execute(select(Analysis).where(Analysis.job_id == job_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    # Build response
    result_obj = None
    if analysis.status == "completed":
        result_obj = AnalysisResult(
            status="completed",
            quality={
                "quality_score": analysis.quality_score,
                "is_gradable": analysis.is_gradable == "true"
            } if analysis.quality_score else None,
            biomarkers={
                "av_ratio": analysis.av_ratio,
                "vessel_density": analysis.vessel_density,
                "tortuosity": analysis.tortuosity,
                "branching_angle": analysis.branching_angle
            } if analysis.av_ratio else None,
            disease={
                "dr_grade": analysis.dr_grade,
                "dr_probability": analysis.dr_probability,
                "class_probabilities": analysis.class_probabilities
            } if analysis.dr_grade is not None else None,
            risk={
                "risk_level": analysis.risk_level,
                "confidence": analysis.risk_confidence,
                "reasons": analysis.risk_reasons
            } if analysis.risk_level else None,
            report_url=f"/reports/{os.path.basename(analysis.report_path)}" if analysis.report_path else None
        )
    elif analysis.status == "failed":
        result_obj = AnalysisResult(
            status="failed",
            error_message=analysis.error_message
        )
    else:
        result_obj = AnalysisResult(status=analysis.status)
    
    return AnalysisResponse(
        job_id=job_id,
        status=analysis.status,
        results=result_obj
    )


def _encode_image_data_url(path: str, max_dim: int = 512, as_jpeg: bool = False) -> str | None:
    """Read an image file, resize to max_dim for lightweight browser session storage, and encode as Data URL."""
    if not path or not os.path.exists(path):
        return None
    import cv2

    img = cv2.imread(path)
    if img is None:
        return None

    h, w = img.shape[:2]
    if max(h, w) > max_dim:
        scale = max_dim / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)))

    ext = ".jpg" if as_jpeg else ".png"
    mime = "image/jpeg" if as_jpeg else "image/png"
    encode_params = [int(cv2.IMWRITE_JPEG_QUALITY), 85] if as_jpeg else []
    ok, buf = cv2.imencode(ext, img, encode_params)
    if not ok:
        return None
    b64 = base64.b64encode(buf.tobytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


@router.post("/stateless", response_model=AnalysisResponse)
async def run_stateless_analysis(
    age: int = Form(...),
    bp_systolic: float = Form(None),
    bp_diastolic: float = Form(None),
    blood_sugar: float = Form(None),
    cholesterol: float = Form(None),
    diabetes_history: bool = Form(False),
    image: UploadFile = File(...),
):
    """
    Stateless ML inference endpoint (no authentication or database required).
    Executes the 4-model PyTorch pipeline and returns results + base64 masks
    directly for browser sessionStorage persistence.
    """
    from app.ml_interface.pipeline_gateway import PipelineGateway

    job_id = f"JOB-{uuid.uuid4().hex[:12].upper()}"
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    safe_name = os.path.basename(image.filename or "scan.png")
    image_path = os.path.join(settings.UPLOAD_DIR, f"{job_id}_{safe_name}")

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    clinical_data = {
        "age": age,
        "bp_systolic": bp_systolic,
        "bp_diastolic": bp_diastolic,
        "blood_sugar": blood_sugar,
        "cholesterol": cholesterol,
        "diabetes_history": diabetes_history,
    }

    mask_paths_to_clean = []
    try:
        gateway = PipelineGateway()
        pipeline_result = await asyncio.to_thread(gateway.run, image_path, clinical_data)

        if pipeline_result.mask_paths:
            mask_paths_to_clean.extend(
                p for p in pipeline_result.mask_paths.values() if isinstance(p, str)
            )

        if pipeline_result.status != "completed":
            return AnalysisResponse(
                job_id=job_id,
                status="failed",
                results=AnalysisResult(
                    status="failed",
                    error_message=pipeline_result.error or "Pipeline failed during execution",
                ),
            )

        raw_data_url = _encode_image_data_url(image_path, max_dim=512, as_jpeg=True)
        vessel_data_url = _encode_image_data_url(
            (pipeline_result.mask_paths or {}).get("vessel_mask", ""), max_dim=512, as_jpeg=False
        )
        av_overlay_data_url = _encode_image_data_url(
            (pipeline_result.mask_paths or {}).get("av_overlay", ""), max_dim=512, as_jpeg=True
        )

        return AnalysisResponse(
            job_id=job_id,
            status="completed",
            results=AnalysisResult(
                status="completed",
                image_url=raw_data_url,
                masks={
                    "vessel": vessel_data_url,
                    "av_overlay": av_overlay_data_url or vessel_data_url,
                },
                quality=pipeline_result.quality,
                biomarkers=pipeline_result.biomarkers,
                disease=pipeline_result.disease,
                risk=pipeline_result.risk,
            ),
        )
    finally:
        for p in [image_path, *mask_paths_to_clean]:
            try:
                if p and os.path.exists(p):
                    os.remove(p)
            except OSError:
                pass