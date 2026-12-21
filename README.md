# ABB Robotics Facility Digital Twin (scaffold v0.1)

## Run
Frontend: `cd frontend && npm install && npm run dev` -> open the printed URL (use https/localhost for WebXR).
Backend (optional): `cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --port 8000`

## Status (honest)
- LAYOUT: ported from the user's own vr-lab/index.html (their traced layout drawing, 36 m wide default): walls, doors, glass/frosted partitions, floors, green pathways, 7 cells + 5 fence slots, mesh edge fences, rooms and furniture. Authoritative; do not re-derive from the video.
- Verified: type-check + production build pass; headless render shows the entrance hall, reception desk, Pathway 1, cell fences and the cell panel. Not tested on a headset.
- Cells are empty spaces with a generic placeholder robot (FRONTEND DEMO). Real robots come from per-cell .glb exports, which your vr-lab already loads; this React project does not load them yet.
- Backend: read-only RWS 1.0 bridge (paths unverified), RAPID inspector. Controller start/stop disabled (HTTP 501).
- Labels are drawn locally (no font/HDR downloads), so it works offline.
