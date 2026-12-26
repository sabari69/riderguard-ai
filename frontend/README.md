# RiderGuard AI frontend
    npm install
    cp .env.example .env
    npm run dev          # http://localhost:5173

## Backend integration
Used: GET /api/health, POST /api/videos/upload, GET /api/videos/{id}/status and /results.
History is kept in this browser's localStorage because the backend has no list endpoint.

Placeholders (endpoint missing): GET /api/videos, annotated video, GET /api/incidents,
GET /api/hotspots, GET /api/analytics/overview, live stream.

## Deploy to Vercel
Root directory `frontend`, preset Vite, build `npm run build`, output `dist`.
Set VITE_API_URL to the backend's HTTPS URL, and add the Vercel URL to the backend's CORS_ORIGINS.
