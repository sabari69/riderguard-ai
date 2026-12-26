# RiderGuard AI
Predicting Road Conflicts Before Accidents Happen.

## Run
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python -m pytest -q
    uvicorn app.main:app --reload     # API docs: http://localhost:8000/docs

## Architecture
React (Vercel) -> FastAPI (GPU host or Render) -> worker -> Supabase Postgres + Storage

AI pipeline: OpenCV frames -> YOLO -> ByteTrack -> rider suppression -> velocity
-> closest point of approach -> risk score -> incident (3 consecutive frames)

## Target structure
    backend/app/{main,pipeline,risk}.py   (built)
    backend/app/{auth,db,hotspots}.py     (next)
    frontend/src/{pages,components,api}   (next)
    supabase/schema.sql                   (next)

Frontend dependencies: react, vite, tailwindcss, recharts, react-leaflet, leaflet.

## Database plan (every table: id, created_at)
- users: email, role (passwords handled by Supabase Auth)
- videos: user_id, storage_path, status, lat, lng (nullable)
- tracked_objects: video_id, track_id, class
- detections: tracked_object_id, frame, box, confidence
- incidents: video_id, time_s, score, level, ids, reason
- hotspots: lat, lng, event_count, severity (only from real coordinates)
- alerts: incident_id, severity, message
Index the foreign keys and incidents(level, created_at).

## API
Built: GET /api/health, POST /api/videos/upload, GET /api/videos/{id}/status and /results.
Planned: POST /api/auth/register and /login, GET /api/videos, /api/incidents,
/api/incidents/{id}, /api/hotspots, /api/analytics/overview.

## Limitations
- No camera calibration: distance and TTC are image-plane estimates, affected by perspective.
- Braking and sharp turns are not scored yet.
- Jobs live in memory and are lost on restart; no authentication, so don't deploy publicly yet.
- Upload size is checked after the server receives the file.
- Annotated video is mp4v; convert to H.264 for browser playback.
- Ultralytics is AGPL-3.0; check this suits your submission.
