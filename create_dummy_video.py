import cv2
import numpy as np

# Create a 2-second dummy video to test the upload and analysis flow
out = cv2.VideoWriter('demo_video.mp4', cv2.VideoWriter_fourcc(*'mp4v'), 10.0, (640, 480))
for i in range(20):
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    # Give it a generic dark gray background with some text to act as a placeholder face
    frame[:] = (50, 50, 50)
    cv2.putText(frame, "KYC Demo Face", (180, 240), cv2.FONT_HERSHEY_SIMPLEX, 1, (200, 200, 200), 2)
    out.write(frame)
out.release()
print("demo_video.mp4 created successfully.")
