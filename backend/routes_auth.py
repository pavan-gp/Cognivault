import os
from flask import Blueprint, request, jsonify
from database import users_collection
import bcrypt
import jwt
import datetime
auth_bp = Blueprint('auth', __name__)

# Secret key for JWT
JWT_SECRET = os.environ.get("JWT_SECRET", "super-secret-hackathon-key-123")
# Google Client ID (Set this in environment variables or hardcode for hackathon demo)
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "YOUR_GOOGLE_CLIENT_ID") 

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    # Check if user already exists
    if users_collection.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 400

    # Hash password
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    user = {
        "name": name,
        "email": email,
        "password": hashed_password.decode('utf-8'),
        "created_at": datetime.datetime.utcnow()
    }
    
    users_collection.insert_one(user)
    
    # Generate token
    token = jwt.encode({
        'email': email,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, JWT_SECRET, algorithm="HS256")

    return jsonify({"message": "User registered successfully", "token": token, "user": {"name": name, "email": email}}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = users_collection.find_one({"email": email})
    
    if not user or not bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
        return jsonify({"error": "Invalid email or password"}), 401

    # Generate token
    token = jwt.encode({
        'email': email,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, JWT_SECRET, algorithm="HS256")

    return jsonify({"message": "Login successful", "token": token, "user": {"name": user.get('name'), "email": email}}), 200

