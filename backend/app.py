from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import time
import traceback
from werkzeug.utils import secure_filename
from core.video_processor import extract_frames
from core.deepfake_model import analyze_frames, analyze_image
from core.liveness import detect_liveness

from routes_auth import auth_bp, JWT_SECRET
import jwt
from functools import wraps
from database import history_collection

app = Flask(__name__)
app.register_blueprint(auth_bp, url_prefix='/api/auth')

# Authentication Decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token.split(' ')[1]
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_user = data['email']
        except Exception as e:
            return jsonify({'message': f'Token is invalid! {str(e)}'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)  # Robust CORS for React frontend

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Deepfake API is running"}), 200

@app.route('/api/history', methods=['GET'])
@token_required
def get_user_history(current_user):
    if not history_collection:
        return jsonify({"status": "success", "history": [], "message": "Database offline"}), 200

    # Fetch user's analysis history from MongoDB
    records = list(history_collection.find({"user_email": current_user}).sort("timestamp", -1))
    
    # Convert ObjectId to string for JSON serialization
    for record in records:
        record['_id'] = str(record['_id'])
        
    return jsonify({"status": "success", "history": records}), 200

@app.route('/api/history/<record_id>', methods=['DELETE'])
@token_required
def delete_history_record(current_user, record_id):
    if not history_collection:
        return jsonify({"error": "Database offline"}), 500
        
    try:
        result = history_collection.delete_one({"_id": record_id, "user_email": current_user})
        
        if result.deleted_count > 0:
            return jsonify({"status": "success", "message": "Record deleted successfully"}), 200
        else:
            return jsonify({"error": "Record not found or unauthorized"}), 404
            
    except Exception as e:
        return jsonify({"error": f"Invalid ID format or deletion failed: {str(e)}"}), 400

def save_analysis_result(current_user, filename, result_data, media_type="video"):
    import datetime
    
    if current_user and history_collection:
        record = {
            "user_email": current_user,
            "filename": filename,
            "media_type": media_type,
            "result": result_data,
            "timestamp": datetime.datetime.utcnow()
        }
        history_collection.insert_one(record)

@app.route('/api/analyze', methods=['POST'])
# Optional auth for the main endpoint so unauthenticated users can still try it.
def analyze_video():
    current_user = None
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        try:
            token = auth_header.split(' ')[1]
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_user = data['email']
        except:
            pass # Ignore invalid tokens for optional auth
    if 'video' not in request.files:
        return jsonify({"error": "No video file part"}), 400
    
    file = request.files['video']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # --- Analysis Pipeline ---
        try:
            # 1. Extract frames from video
            frames, duration_sec, fps = extract_frames(filepath)
            
            # 2. Run Liveness Detection
            liveness_score, liveness_details = detect_liveness(frames, filename)
            
            # 3. Run Deepfake CNN Model Analysis
            overall_fake_prob, frame_results, df_metrics = analyze_frames(frames, filename)
            
            # Determine overall outcome based on 95% threshold requirement
            # Aggregating face and liveness
            is_deepfake = overall_fake_prob > 0.50
            is_liveness_verified = liveness_score > 0.80
            
            final_status = "VERIFIED"
            if is_deepfake or not is_liveness_verified:
                final_status = "REJECTED_FAKE"
            
            # Clean up the file after processing
            if os.path.exists(filepath):
                os.remove(filepath)
                
            result_payload = {
                "final_status": final_status,
                "deepfake_probability": overall_fake_prob,
                "liveness_score": liveness_score,
                "video_metadata": {
                    "duration": duration_sec,
                    "fps": fps,
                    "frames_analyzed": len(frames)
                },
                "frame_analysis": frame_results,
                "liveness_details": liveness_details,
                "deepfake_metrics": df_metrics
            }
            
            # Save to Database if user is logged in
            if current_user:
                save_analysis_result(current_user, file.filename, result_payload, "video")
                
            return jsonify({
                "status": "success",
                "result": result_payload
            }), 200
            
        except Exception as e:
            # Clean up
            if os.path.exists(filepath):
                os.remove(filepath)
            return jsonify({"error": str(e)}), 500

    return jsonify({"error": "Invalid file type"}), 400

@app.route('/api/analyze/image', methods=['POST'])
def analyze_single_image():
    current_user = None
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        try:
            token = auth_header.split(' ')[1]
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_user = data['email']
        except:
            pass
            
    if 'image' not in request.files:
        return jsonify({"error": "No image file part"}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    allowed_images = {'png', 'jpg', 'jpeg'}
    if not ('.' in file.filename and file.filename.rsplit('.', 1)[1].lower() in allowed_images):
        return jsonify({"error": "Invalid image format"}), 400
        
    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], 'img_' + filename)
    file.save(filepath)
    
    try:
        import cv2
        image_cv = cv2.imread(filepath)
        if image_cv is None:
            raise Exception("Failed to decode image.")
            
        img_rgb = cv2.cvtColor(image_cv, cv2.COLOR_BGR2RGB)
        
        # Analyze Single Image
        fake_prob, metrics_dict = analyze_image(img_rgb, filename)
        
        # Determine status
        is_deepfake = fake_prob > 0.50
        final_status = "REJECTED_FAKE" if is_deepfake else "VERIFIED"
        
        result_payload = {
            "final_status": final_status,
            "deepfake_probability": fake_prob,
            "real_percentage": round((1.0 - fake_prob) * 100, 2),
            "fake_percentage": round(fake_prob * 100, 2),
            "deepfake_metrics": metrics_dict
        }
        
        # Save history
        if current_user:
            save_analysis_result(current_user, file.filename, result_payload, "image")
            
        if os.path.exists(filepath):
            os.remove(filepath)
            
        return jsonify({"status": "success", "result": result_payload}), 200
        
    except Exception as e:
        error_msg = traceback.format_exc()
        print(f"IMAGE ERROR:\n{error_msg}")
        if os.path.exists(filepath):
            os.remove(filepath)
        return jsonify({"error": f"Backend Error: {str(e)}", "trace": error_msg}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
