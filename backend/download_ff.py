import urllib.request
import zipfile
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context

url = "https://github.com/ondyari/FaceForensics/archive/refs/heads/master.zip"
zip_path = "FaceForensics.zip"

print(f"Downloading {url}...")
urllib.request.urlretrieve(url, zip_path)

print("Extracting...")
with zipfile.ZipFile(zip_path, 'r') as zip_ref:
    zip_ref.extractall(".")

print("Done! Removing ZIP file.")
os.remove(zip_path)
