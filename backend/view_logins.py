import sqlite3

def view_logins():
    print("--- User Logins ---")
    try:
        conn = sqlite3.connect('cognivault.db')
        conn.row_factory = sqlite3.Row
        
        users = conn.execute("SELECT name, email, password, google_auth FROM users").fetchall()
        
        if not users:
            print("No users found in database.")
            return
            
        print(f"{'Name':<15} | {'Email':<30} | {'Password Hash/Google Auth':<50}")
        print("-" * 100)
        
        for u in users:
            pwd_display = "Google Authenticated (No Password)" if u['google_auth'] else (u['password'] if u['password'] else "N/A")
            print(f"{u['name']:<15} | {u['email']:<30} | {pwd_display}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    view_logins()
