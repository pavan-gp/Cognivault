import cv2
import os
import numpy as np
import time
from moviepy import VideoFileClip

def extract_frames(video_path, max_frames_to_sample=10):
    """
    Extract frames from the video using a multi-stage decoding strategy.
    """
    if not os.path.exists(video_path):
        raise Exception(f"Video file not found: {video_path}")
        
    file_size = os.path.getsize(video_path)
    print(f"[Video Processor] Analyzing file: {video_path} ({file_size} bytes)")
    
    if file_size == 0:
        raise Exception("The uploaded video file is empty. Please try recording again.")

    frames = []
    duration_sec = 0
    fps = 0

    # Strategy 1: MoviePy (Best for .webm)
    try:
        print("[Video Processor] Attempting MoviePy decoding...")
        with VideoFileClip(video_path) as clip:
            duration_sec = clip.duration
            fps = clip.fps
            
            # Ensure we have a valid duration
            if duration_sec <= 0:
                print("[Video Processor] MoviePy reported 0 duration, attempting manual frame iterate...")
                # Fallback to iteration if duration is missing (common in webm)
                for i, frame in enumerate(clip.iter_frames()):
                    if i % 10 == 0: # Sample every 10th frame
                        frames.append(frame)
                    if len(frames) >= max_frames_to_sample:
                        break
            else:
                times = np.linspace(0, duration_sec, max_frames_to_sample, endpoint=False)
                for t in times:
                    frames.append(clip.get_frame(t))
                    
        if len(frames) > 0:
            print(f"[Video Processor] Successfully extracted {len(frames)} frames using MoviePy")
            return frames, round(duration_sec, 2), round(fps or 30, 0)
            
    except Exception as e:
        print(f"[Video Processor] MoviePy decoding failed: {e}")

    # Strategy 2: OpenCV (Standard fallback)
    try:
        print("[Video Processor] Falling back to OpenCV decoding...")
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
             # Last resort: Try with different backend
             cap = cv2.VideoCapture(video_path, cv2.CAP_FFMPEG)
             
        if cap.isOpened():
            fps = cap.get(cv2.CAP_PROP_FPS) or 30
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            duration_sec = total_frames / fps if (fps and total_frames > 0) else 1
            
            step = max(1, total_frames // max_frames_to_sample) if total_frames > 0 else 5
            
            count = 0
            while len(frames) < max_frames_to_sample:
                ret, frame = cap.read()
                if not ret:
                    break
                if count % step == 0:
                    frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                count += 1
            cap.release()
            
            if len(frames) > 0:
                print(f"[Video Processor] Successfully extracted {len(frames)} frames using OpenCV")
                return frames, round(duration_sec, 2), round(fps, 0)
    except Exception as e:
        print(f"[Video Processor] OpenCV decoding failed: {e}")

    raise Exception(f"Video Decoding Failure: The system could not extract frames from {os.path.basename(video_path)}. Please ensure it is a valid video format.")
