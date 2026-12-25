# SmartFlow AI — Person 3 Handoff Package

This package contains the React admin dashboard and a Google Colab notebook for the camera-AI prototype.

## Folder structure
- `frontend/` — React + Vite dashboard with Leaflet map.
- `camera-ai/SmartFlow_AI_Camera_AI_Person3.ipynb` — Colab notebook for YOLO vehicle detection, optional traffic-video tracking, five-frame confirmation, and event-payload preparation.
- `camera-ai/camera_test.py` — local webcam preview only (not AI inference).
- `camera-ai/requirements.txt` — Python dependencies.

## Run the frontend
1. Install Node.js (LTS recommended).
2. Open a terminal in `frontend`.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite.

## Connect the backend
Copy `frontend/.env.example` to `frontend/.env` and replace values with the backend team's confirmed addresses:
- `VITE_API_BASE_URL` — backend HTTP base URL (the dashboard checks `/health`).
- `VITE_WS_URL` — backend WebSocket URL.

The dashboard currently falls back to clearly labelled sample/demo values when no live backend data is received. The example WebSocket expects JSON messages with optional `ambulance`, `junctions`, and `alerts` fields. Coordinate the exact event schema with the backend developer before integration.

## Camera AI status and limitations
- YOLO11n COCO pretrained model was successfully tested on the official Ultralytics bus image. It detected a bus and people.
- COCO classes include car (2), motorcycle (3), bus (5), truck (7), but no dedicated ambulance class.
- The five-frame code in the notebook is generic vehicle-track confirmation, not ambulance recognition.
- Ambulance-specific recognition requires a suitable ambulance-labelled dataset and trained/validated weights (for example, a custom `best.pt`).
- The local webcam script is only a camera preview.
- Local Windows PyTorch was previously blocked by an Application Control policy. Do not disable Windows security to bypass it; use Colab for the prototype.
- No backend URL was provided when this package was prepared. The payload cell only constructs a sample event; it does not send network requests.

## Before presenting as a complete integrated system
1. Get the backend HTTP endpoint and WebSocket URL from the backend teammate.
2. Agree on request/event JSON fields and camera-to-junction mapping.
3. Replace demo dashboard data with backend messages.
4. Test on actual traffic footage.
5. Train and validate ambulance-specific weights before claiming ambulance detection.
6. Validate signal control and fail-safe behaviour with the traffic-control team. This demo must not directly control real traffic signals.

## Team handoff message
I have completed the Person 3 frontend dashboard and prepared the YOLO camera-AI prototype. The dashboard currently uses demo data until backend API/WebSocket details are shared. YOLO11n successfully detects general COCO objects (including buses), but it does not include an ambulance class. The Colab notebook includes the detection test, optional vehicle tracking with five-frame confirmation, and the event payload format. Please share the confirmed API URL, WebSocket URL, and JSON schema so I can complete live integration.
