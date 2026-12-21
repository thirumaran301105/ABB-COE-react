# ABB Robotics Facility Digital Twin (scaffold v0.1)

## Run
Frontend: `cd frontend && npm install && npm run dev` -> open the printed URL (use https/localhost for WebXR).
Backend (optional): `cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --port 8000`

## Status (honest)
- BUILDING: exported from the user's UPDATED vr-lab/index.html by running it headless (GLTFExporter): `frontend/public/lab.glb` (walls, glass, doorways, floors, furniture, murals), `src/layout/labels.json` (labels; the editor's "+ Upload cell" prompts removed) and `src/layout/layout.json` (collision boxes, cells, rooms). Authoritative; regenerate from their file, never hand-edit.
- Verified: type-check + build pass; headless render shows the entrance (ABB mural, Welcome desk, cobot wall), Pathway 1 and the cell bays; collisions use the exported boxes. Not tested on a headset.
- Cells are empty spaces with a generic placeholder robot (FRONTEND DEMO). Real robots come from per-cell .glb exports, which your vr-lab loads; this React project does not yet.
- Doors are exported open (no swinging leaves); ceilings are not in the export.
- Backend: read-only RWS 1.0 bridge (paths unverified), RAPID inspector. Controller start/stop disabled (HTTP 501).
