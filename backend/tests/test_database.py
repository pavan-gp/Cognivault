import pytest
from database import users_collection, history_collection

def test_insert_and_find_user():
    user_data = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "hashed_password_mock",
        "google_auth": False
    }
    
    # Insert user
    result = users_collection.insert_one(user_data)
    assert hasattr(result, 'inserted_id')
    assert result.inserted_id is not None
    
    # Find user
    found_user = users_collection.find_one({"email": "test@example.com"})
    assert found_user is not None
    assert found_user["name"] == "Test User"
    assert found_user["email"] == "test@example.com"
    
def test_find_nonexistent_user():
    found_user = users_collection.find_one({"email": "does_not_exist@example.com"})
    assert found_user is None
    
def test_insert_and_find_history():
    history_data = {
        "user_email": "test@example.com",
        "filename": "video1.mp4",
        "media_type": "video",
        "result": {"fake_prob": 0.8}
    }
    
    # Insert history
    result = history_collection.insert_one(history_data)
    assert hasattr(result, 'inserted_id')
    
    # Find history
    records = list(history_collection.find({"user_email": "test@example.com"}))
    assert len(records) >= 1
    assert records[0]["filename"] == "video1.mp4"
    assert records[0]["result"]["fake_prob"] == 0.8
    
    # Delete history
    delete_result = history_collection.delete_one({"_id": records[0]["_id"], "user_email": "test@example.com"})
    assert delete_result.deleted_count == 1
