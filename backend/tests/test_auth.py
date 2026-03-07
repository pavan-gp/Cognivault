import json

def test_register_user(client):
    response = client.post('/api/auth/register', 
                           data=json.dumps({
                               "name": "Auth Test User",
                               "email": "authtest@example.com",
                               "password": "password123"
                           }),
                           content_type='application/json')
    assert response.status_code == 201
    data = json.loads(response.data)
    assert "token" in data
    assert data["message"] == "User registered successfully"

def test_register_duplicate_user(client):
    response = client.post('/api/auth/register', 
                           data=json.dumps({
                               "name": "Auth Test User",
                               "email": "authtest@example.com",
                               "password": "password123"
                           }),
                           content_type='application/json')
    assert response.status_code == 400
    data = json.loads(response.data)
    assert data["error"] == "Email already registered"

def test_login_user(client):
    response = client.post('/api/auth/login', 
                           data=json.dumps({
                               "email": "authtest@example.com",
                               "password": "password123"
                           }),
                           content_type='application/json')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert "token" in data
    assert data["message"] == "Login successful"

def test_login_invalid_password(client):
    response = client.post('/api/auth/login', 
                           data=json.dumps({
                               "email": "authtest@example.com",
                               "password": "wrongpassword"
                           }),
                           content_type='application/json')
    assert response.status_code == 401
    data = json.loads(response.data)
    assert data["error"] == "Invalid email or password"
