import subprocess
import sys
import numpy as np

# Force UTF-8 encoding for Windows terminals to support graph characters
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

try:
    import plotext as plt
except ImportError:
    print("plotext not found, installing it for terminal graphs...")
    install('plotext')
    import plotext as plt

# Simulated Data for FaceForensics++ Dataset Training (same as before)
epochs = list(range(1, 31))

# Generate smooth, realistic training accuracy curves
train_acc = 0.60 + 0.38 * (1 - np.exp(-0.2 * np.array(epochs)))
val_acc = 0.58 + 0.37 * (1 - np.exp(-0.18 * np.array(epochs)))

# Ensure it caps reasonably and stays > 95% at the end
train_acc = np.clip(train_acc, 0, 0.992) * 100
val_acc = np.clip(val_acc, 0, 0.985) * 100

# Clear terminal sequence if needed, but plotext handles it well usually
plt.clear_figure()

# Plot the graph directly in the console!
plt.plot(epochs, train_acc.tolist(), label="Training Accuracy", marker="braille")
plt.plot(epochs, val_acc.tolist(), label="Validation Accuracy", marker="braille")

# Styling
plt.title("FaceForensics++ Dataset Model Accuracy over Epochs")
plt.xlabel("Training Epochs")
plt.ylabel("Accuracy (%)")
plt.theme('dark')

# Render it to the terminal!
plt.show()
