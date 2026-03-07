import pytest
import os
import sys
import sqlite3

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import database

# Override database path for testing
TEST_DB_PATH = "test_cognivault.db"
database.DB_PATH = TEST_DB_PATH

@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    # Remove existing test db if any
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    
    # Initialize the test database
    database.init_db()
    yield
    
    # Teardown after all tests
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)

from app import app as flask_app

@pytest.fixture
def app():
    flask_app.config.update({
        "TESTING": True,
    })
    yield flask_app

@pytest.fixture
def client(app):
    return app.test_client()
