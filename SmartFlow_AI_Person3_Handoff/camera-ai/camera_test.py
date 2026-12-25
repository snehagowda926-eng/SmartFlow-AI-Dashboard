"""
SmartFlow AI camera preview (OpenCV only).
Local PyTorch/YOLO may be blocked by Windows Application Control on some systems.
This script only previews the webcam; it does NOT perform AI detection.
"""
import cv2

camera = cv2.VideoCapture(0)
if not camera.isOpened():
    raise SystemExit("Camera not found. Check Windows camera permissions or camera index.")

print("Camera started. Press Q to close.")
while True:
    ok, frame = camera.read()
    if not ok:
        print("Unable to read camera frame.")
        break
    cv2.putText(frame, "SMARTFLOW AI - CAMERA FEED (PREVIEW ONLY)", (20, 35),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 255, 0), 2)
    cv2.imshow("SmartFlow AI Camera", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break
camera.release()
cv2.destroyAllWindows()
