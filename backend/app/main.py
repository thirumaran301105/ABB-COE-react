import asyncio, json
from fastapi import FastAPI, UploadFile, WebSocket, WebSocketDisconnect, HTTPException
from .robotstudio.rws_bridge import RwsBridge
from .robotstudio.rapid_parser import parse_module

app = FastAPI(title="ABB Digital Twin Backend")
bridge = RwsBridge()

@app.get("/api/status")
async def status():
    return {"backend": "ok", "robotstudio": await bridge.status()}

@app.post("/api/rapid/inspect")
async def inspect(file: UploadFile):
    return parse_module((await file.read()).decode("utf-8", "replace"))

@app.post("/api/sim/{cmd}")
async def command(cmd: str):
    if cmd not in {"start", "stop", "reset", "pause", "resume", "home"}:
        raise HTTPException(400, "unknown command")
    st = await bridge.status()
    if not st["connected"]:
        raise HTTPException(503, f"RobotStudio controller not connected: {st.get('error')}")
    raise HTTPException(501, "Controller commands are intentionally disabled until the approved RAPID entry point is confirmed.")

@app.websocket("/ws")
async def ws(sock: WebSocket):
    await sock.accept()
    try:
        while True:
            st = await bridge.status()
            msg = {"type": "state", "connected": st["connected"], "source": "robotstudio" if st["connected"] else "none"}
            if st["connected"]:
                try: msg["joints"] = await bridge.joints()
                except Exception as e: msg["error"] = str(e)
            else: msg["error"] = st.get("error")
            await sock.send_text(json.dumps(msg)); await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        pass
