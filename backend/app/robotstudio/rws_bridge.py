"""Robot Web Services (RWS) bridge to a RobotStudio VIRTUAL controller. READ-ONLY for now.

Endpoints below follow RWS 1.0 (RobotWare 6 / IRC5, HTTP + Basic auth, default 'Default User'/'robotics').
RobotWare 7 / OmniCore uses RWS 2.0 (HTTPS, different paths) and is NOT implemented here.
These paths are from ABB documentation and have NOT been verified against your controller yet; verify before relying on them.
No start/stop/reset commands are sent to a controller until the approved RAPID entry point is identified and confirmed.
"""
import httpx

class RwsBridge:
    def __init__(self, host="http://localhost", user="Default User", password="robotics", mechunit="ROB_1"):
        self.base, self.auth, self.unit = host.rstrip("/"), (user, password), mechunit

    async def _get(self, path: str):
        async with httpx.AsyncClient(timeout=2.0, auth=httpx.DigestAuth(*self.auth)) as c:
            r = await c.get(f"{self.base}{path}", params={"json": 1})
            r.raise_for_status()
            return r.json()

    async def status(self) -> dict:
        try:
            ctrl = await self._get("/rw/panel/ctrlstate")
            return {"connected": True, "ctrlstate": ctrl}
        except Exception as e:  # never pretend: report the error
            return {"connected": False, "error": f"{type(e).__name__}: {e}"}

    async def joints(self) -> dict:
        return await self._get(f"/rw/motionsystem/mechunits/{self.unit}/jointtarget")
