# Layout & equipment inventory from "ABB LAB TOUR" video (283 s, 360° Panoee tour, 57 frames reviewed)

Legend: CONFIRMED = visible/named in video. ESTIMATED = position/size guessed. UNKNOWN = not determinable from video.
The video is a hotspot-to-hotspot 360° tour: it gives NAMES, APPEARANCE and CONNECTIVITY, but no metric dimensions or floor plan.

## Spaces (tour order)
| Space | Status | What the video shows |
|---|---|---|
| Reception / entrance | CONFIRMED | "ABB Robotics – SRM Easwari Global Excellence Center", Easwari Engineering College logo, white "Welcome" desk, brown seating, large window, dark wood-slat ceiling, glass double door to hallway |
| Hallway 1 (cell corridor) | CONFIRMED | Green epoxy walkway with yellow edging, wavy LED line + exposed ducts, frosted-glass partitions one side, yellow-post mesh cell fences the other, glass double doors |
| 3D Bin (2) cell | CONFIRMED (name) | Hotspot label "3D Bin (2)"; robot station with bins visible through fence. A "3D Bin (1)" may exist: UNKNOWN |
| Cell 2 | CONFIRMED (name) | Hotspot "Cell 2"; robot with wooden fixture table |
| Welding Cell | CONFIRMED (name) | Hotspot "Welding Cell"; ABB robots, fume-extraction arm, red welding power source, controller cabinet, ABB-branded positioner/table, info board with QR code |
| Cell 1 | CONFIRMED (name, partly legible) | Robot on grey positioner |
| Cell 3 / dark enclosure | PARTLY legible | Dark-walled cell, turntable/work table, safety scanner, blue coiled air hose, tablet/pendant on table |
| Simulation Room (1) (labelled "Stimulation Room" in video) | CONFIRMED | Dark floor, rows of PCs/monitors, black mesh chairs, glass walls, warm cove lighting |
| Simulation Room (2) | UNKNOWN | Second similar room implied by "(1)" |
| Training Room | CONFIRMED | Many black chairs in rows, long tables, dark floor |
| Sanding Cell | CONFIRMED (name) | Enclosed cabin with window, inside open hall |
| Open hall (storage/assembly) | CONFIRMED | Columns wrapped with ABB/college branding, grey floor with green walkway, pallets of ABB cartons, green chiller-type machine, yellow pallet stacker, brown roller-shutter door, desks/discussion area, workbench shelves |
| Pantry | CONFIRMED (name) | Orange cabinetry, counter, microwave/appliance |
| Emergency exit | CONFIRMED | Green exit sign above a door in the open hall; fire extinguishers on floor/walls |
| Hallway 2 / long beige corridor | CONFIRMED | Long corridor with cream walls and glass-walled rooms; connection to Hallway 1 UNKNOWN |

## Not determinable from the video
Exact room dimensions and positions; robot models (IRB type) per cell; number of floors (only one seen); controller types; network/electrical wiring; vision-system models; precise cell order along the corridor.

## What the software now uses
`frontend/src/layout/layout.json` — names, adjacency and look follow the video; every dimension is an estimate and editable. Items with `seen:false` are flagged "(unverified)". Robot models stay "TBC from .rspag" until that file is provided.
