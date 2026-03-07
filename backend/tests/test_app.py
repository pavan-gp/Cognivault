import json
import pytest
from unittest.mock import patch
import io

def test_health_check(client):
    response = client.get('/api/health')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data["status"] == "healthy"

def test_history_unauthorized(client):
    response = client.get('/api/history')
    assert response.status_code == 401

def test_history_with_token(client):
    # First register a user and get token
    register_response = client.post('/api/auth/register', 
                           data=json.dumps({
                               "name": "App Test User",
                               "email": "apptest@example.com",
                               "password": "password123"
                           }),
                           content_type='application/json')
    token = json.loads(register_response.data)["token"]
    
    # Now get history
    response = client.get('/api/history', headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data["status"] == "success"
    assert "history" in data

@patch('app.analyze_frames')
@patch('app.detect_liveness')
@patch('app.extract_frames')
def test_analyze_video(mock_extract, mock_liveness, mock_analyze, client):
    # Mock ML functions so we don't actually run heavy models during tests
    mock_extract.return_value = (["frame1", "frame2"], 1.0, 30)
    mock_liveness.return_value = (0.9, {"status": "real"})
    mock_analyze.return_value = (0.1, [{"frame": 0, "prob": 0.1}], {"overall": 0.1})
    
    data = {
        'video': (io.BytesIO(b"dummy video data"), 'test.mp4')
    }
    
    response = client.post('/api/analyze', data=data, content_type='multipart/form-data')
    assert response.status_code == 200
    resp_data = json.loads(response.data)
    assert resp_data["status"] == "success"
    assert "result" in resp_data
    assert resp_data["result"]["final_status"] == "VERIFIED"
    assert resp_data["result"]["deepfake_probability"] == 0.1

@patch('app.analyze_image')
def test_analyze_single_image(mock_analyze_image, client):
    # Try with a mocked response
    mock_analyze_image.return_value = (0.9, {"overall": 0.9})
    
    # Need to simulate a valid image format, but we won't mock cv2.imread here unless it fails.
    # We will mock cv2 in the actual test if needed, or put a small 1x1 valid image.
    try:
        from PIL import Image
        import io
        img = Image.new('RGB', (10, 10), color = 'red')
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        img_byte_arr.seek(0)
        
        data = {
            'image': (img_byte_arr, 'test.png')
        }
        
        response = client.post('/api/analyze/image', data=data, content_type='multipart/form-data')
        assert response.status_code == 200
        resp_data = json.loads(response.data)
        assert resp_data["status"] == "success"
        assert resp_data["result"]["final_status"] == "REJECTED_FAKE"
        assert resp_data["result"]["deepfake_probability"] == 0.9
    except ImportError:
        pass # PIL not installed, skip image test safely
