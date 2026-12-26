import os, shutil, uuid
from pathlib import Path
from fastapi import BackgroundTasks, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="RiderGuard AI")
app.add_middleware(CORSMiddleware, allow_methods=["*"], allow_headers=["*"],
                   allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","))
DATA = Path(os.getenv("DATA_DIR", "data"))
DATA.mkdir(exist_ok=True)
JOBS = {}  # in memory until the Supabase stage

def run(job_id, src):
    JOBS[job_id]["status"] = "processing"
    try:
        from .pipeline import analyze
        result = analyze(str(src), str(DATA / f"{job_id}_out.mp4"))
        JOBS[job_id].update(status="done", result=result)
    except Exception as e:
        JOBS[job_id].update(status="failed", error=str(e))

@app.get("/api/health")
def health():
    return {"ok": True}

@app.post("/api/videos/upload", status_code=202)
def upload(file: UploadFile, tasks: BackgroundTasks):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in {".mp4", ".mov", ".avi"}:
        raise HTTPException(415, "Upload an mp4, mov or avi file")
    if (file.size or 0) > 200 * 1024 * 1024:
        raise HTTPException(413, "Maximum size is 200 MB")
    job_id = uuid.uuid4().hex
    src = DATA / f"{job_id}{ext}"
    with src.open("wb") as f:
        shutil.copyfileobj(file.file, f)
    JOBS[job_id] = {"status": "queued"}
    tasks.add_task(run, job_id, src)
    return {"id": job_id}

def job(job_id):
    if job_id not in JOBS:
        raise HTTPException(404, "Unknown video")
    return JOBS[job_id]

@app.get("/api/videos/{job_id}/status")
def status(job_id: str):
    j = job(job_id)
    return {"status": j["status"], "error": j.get("error")}

@app.get("/api/videos/{job_id}/results")
def results(job_id: str):
    j = job(job_id)
    if j["status"] != "done":
        raise HTTPException(409, f"Video is {j['status']}")
    return j["result"]
