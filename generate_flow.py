import urllib.request
import base64
import sys

# Simplified Mermaid code to avoid syntax or length errors from mermaid.ink
mermaid_code = """
graph TD
    classDef C fill:#e3f2fd,stroke:#1565c0,stroke-width:2px;
    classDef S fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef A fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef E fill:#333,stroke:#fff,stroke-width:2px,color:#fff;

    Start((Start)):::E --> Auth{Logged In?}:::S
    
    Auth -->|No| Login[User Login/Register]:::C
    Login --> DB[DB Validation]:::S
    DB --> Auth
    
    Auth -->|Yes| Dash[Dashboard]:::C
    
    Dash --> Input{Input Method}:::C
    Input -->|Webcam| Live[Capture Video]:::C
    Input -->|Upload| Upload[Upload File]:::C
    
    Live --> Pre[OpenCV Preprocessing]:::S
    Upload --> Pre
    
    Pre --> CNN[CNN Model Inference]:::A
    CNN --> Agg[Aggregation Engine]:::S
    
    Agg --> UI[Display Results & Graphs]:::S
    UI --> DBLog[Log Analysis Result]:::S
    
    DBLog --> Actions{Next Action}:::C
    Actions -->|PDF| PDF[Generate PDF]:::S
    PDF --> Dash
    Actions -->|History| Hist[View History]:::C
    Hist --> Dash
    Actions -->|Logout| End((Logout)):::E
"""

# Base64 encode the string
encoded = base64.b64encode(mermaid_code.encode('utf-8')).decode('utf-8')
url = f"https://mermaid.ink/img/{encoded}?bgColor=white"

output_filename = "process_flow.jpg"

try:
    print(f"Downloading from {url}...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response:
        img_data = response.read()
    
    try:
        from PIL import Image
        import io
        img = Image.open(io.BytesIO(img_data))
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
        img.save(output_filename, "JPEG", quality=95)
        print(f"Successfully generated {output_filename}")
    except ImportError:
        print("PIL not installed, saving raw response as PNG instead, renaming to JPG...")
        with open(output_filename, "wb") as f:
            f.write(img_data)
        print(f"Successfully downloaded as {output_filename} (Note: underlying format is PNG)")

except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
