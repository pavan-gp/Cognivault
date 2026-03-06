import sqlite3

def view_database():
    print("--- Cognivault Database Viewer ---")
    
    try:
        conn = sqlite3.connect('cognivault.db')
        conn.row_factory = sqlite3.Row
        
        # View Users
        print("\n[USERS]")
        users = conn.execute("SELECT * FROM users").fetchall()
        if not users:
            print("No users found.")
        for u in users:
            print(f"ID: {u['id']} | Name: {u['name']} | Email: {u['email']} | Google Auth: {bool(u['google_auth'])} | Created: {u['created_at']}")
            
        print("\n----------------------------------")
            
        # View History
        print("\n[ANALYSIS HISTORY]")
        history = conn.execute("SELECT * FROM analysis_history ORDER BY timestamp DESC").fetchall()
        if not history:
            print("No history found.")
        for h in history:
            print(f"Time: {h['timestamp']} | User: {h['user_email']} | File: {h['filename']} | Type: {h['media_type']}")
            
        conn.close()
        
    except sqlite3.Error as e:
        print(f"Database error: {e}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    view_database()
