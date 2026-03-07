import urllib.request
import base64
import sys

# Mermaid definition for the system architecture
mermaid_code = """
graph TD
    classDef frontend fill:#e8f4f8,stroke:#0077b6,stroke-width:2px,color:#000;
    classDef backend fill:#f0f4c3,stroke:#827717,stroke-width:2px,color:#000;
    classDef database fill:#e8eaf6,stroke:#283593,stroke-width:2px,color:#000;
    classDef ai fill:#ffe0b2,stroke:#e65100,stroke-width:2px,color:#000;

    subgraph Client [User Browser]
        UI([React.js + Tailwind\nModern Glassmorphism UI]):::frontend
        Charts([Recharts & Framer Motion]):::frontend
        PDF([jsPDF Reports]):::frontend
    end

    subgraph API [Flask Server]
        Router[Flask RESTful Routes\n+ CORS]:::backend
        Auth{JWT & Bcrypt\nSecurity Guard}:::backend
    end

    subgraph ML [AI Engine]
        OpenCV[OpenCV\nVideo Processing]:::ai
        CNN([Deepfake Detection CNN]):::ai
    end

    subgraph DB [Data]
        SQLite[(SQLite\nUsers & History)]:::database
    end

    UI -->|HTTP Requests| Router
    Router <-->|Auth Validation| Auth
    Auth <-->|Verify User| SQLite
    Router -->|Send Media Feed| OpenCV
    OpenCV -->|Processed Frames| CNN
    CNN -->|Synthetic Probability| Router
    Router -->|Return Inference| UI
    Router -->|Log Scan Result| SQLite
    
    UI -.-> Charts
    UI -.-> PDF
"""

# Base64 encode the string
encoded = base64.b64encode(mermaid_code.encode('utf-8')).decode('utf-8')
url = f"https://mermaid.ink/img/{encoded}?bgColor=white"

output_filename = "system_architecture.jpg"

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
