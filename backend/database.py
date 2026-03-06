import sqlite3
import os
import json
from datetime import datetime
import uuid

DB_PATH = "cognivault.db"

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    c = conn.cursor()
    # Users table
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            google_auth BOOLEAN,
            created_at TIMESTAMP
        )
    ''')
    # History table
    c.execute('''
        CREATE TABLE IF NOT EXISTS analysis_history (
            id TEXT PRIMARY KEY,
            user_email TEXT,
            filename TEXT,
            media_type TEXT,
            result TEXT,
            timestamp TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

init_db()

class SQLiteUsersCollection:
    def find_one(self, query):
        conn = get_db_connection()
        email = query.get('email')
        if email:
            user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
            conn.close()
            if user:
                return dict(user)
        return None

    def insert_one(self, user):
        conn = get_db_connection()
        user_id = str(uuid.uuid4())
        created_at = user.get('created_at', datetime.utcnow())
        conn.execute("INSERT INTO users (id, name, email, password, google_auth, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                     (user_id, user.get('name'), user.get('email'), user.get('password'), user.get('google_auth', False), created_at))
        conn.commit()
        conn.close()
        return type('obj', (object,), {'inserted_id': user_id})

class SQLiteHistoryCollection:
    def insert_one(self, record):
        conn = get_db_connection()
        record_id = str(uuid.uuid4())
        timestamp = record.get('timestamp', datetime.utcnow())
        conn.execute("INSERT INTO analysis_history (id, user_email, filename, media_type, result, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
                     (record_id, record.get('user_email'), record.get('filename'), record.get('media_type'), json.dumps(record.get('result', {})), timestamp))
        conn.commit()
        conn.close()
        return type('obj', (object,), {'inserted_id': record_id})

    def find(self, query=None):
        conn = get_db_connection()
        if query and 'user_email' in query:
            rows = conn.execute("SELECT * FROM analysis_history WHERE user_email = ? ORDER BY timestamp DESC", (query['user_email'],)).fetchall()
        else:
            rows = conn.execute("SELECT * FROM analysis_history ORDER BY timestamp DESC").fetchall()
        
        results = []
        for row in rows:
            r = dict(row)
            r['_id'] = r['id']
            r['result'] = json.loads(r['result']) if r['result'] else {}
            results.append(r)
            
        conn.close()
        
        class MockCursor:
            def __init__(self, data):
                self.data = data
            def sort(self, field, direction=-1):
                return self
            def __iter__(self):
                return iter(self.data)
        
        return MockCursor(results)

    def delete_one(self, query):
        conn = get_db_connection()
        record_id = query.get('_id')
        user_email = query.get('user_email')
        
        cursor = conn.cursor()
        cursor.execute("DELETE FROM analysis_history WHERE id = ? AND user_email = ?", (record_id, user_email))
        deleted_count = cursor.rowcount
        conn.commit()
        conn.close()
        
        return type('obj', (object,), {'deleted_count': deleted_count})

users_collection = SQLiteUsersCollection()
history_collection = SQLiteHistoryCollection()

def get_db():
    return None
