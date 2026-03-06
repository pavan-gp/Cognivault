import matplotlib.pyplot as plt
import numpy as np
import os

# Simulated data based on typical FaceForensics++ benchmark results 
# for a modern CNN (e.g., XceptionNet) over 30 epochs
epochs = np.arange(1, 31)

# Generate realistic training and validation accuracy curves for FaceForensics++
# The dataset is challenging, so validation accuracy typically plateaus around 95-98%
train_acc = 0.65 + 0.34 * (1 - np.exp(-0.25 * epochs)) + np.random.normal(0, 0.005, size=len(epochs))
val_acc = 0.62 + 0.33 * (1 - np.exp(-0.20 * epochs)) + np.random.normal(0, 0.008, size=len(epochs))

# Ensure values are capped realistically
train_acc = np.clip(train_acc, 0, 0.995)
val_acc = np.clip(val_acc, 0, 0.982)

# Generate Loss curves
train_loss = 1.1 * np.exp(-0.22 * epochs) + np.random.normal(0, 0.02, size=len(epochs))
val_loss = 1.25 * np.exp(-0.18 * epochs) + np.random.normal(0, 0.03, size=len(epochs))
train_loss = np.clip(train_loss, 0.05, 2.0)
val_loss = np.clip(val_loss, 0.08, 2.0)


# Create the plot using matplotlib.pyplot
plt.style.use('dark_background')
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
fig.suptitle('FaceForensics++ Dataset: Deepfake Detection Accuracy & Loss', fontsize=18, fontweight='bold', color='#e2e8f0', y=1.02)

# Plot 1: Accuracy
ax1.plot(epochs, train_acc * 100, label='Training Accuracy', color='#3b82f6', linewidth=2.5, marker='o', markersize=4)
ax1.plot(epochs, val_acc * 100, label='Validation Accuracy', color='#10b981', linewidth=2.5, marker='s', markersize=4)
ax1.axhline(y=95, color='#ef4444', linestyle='--', linewidth=1.5, alpha=0.7, label='Target Hackathon Accuracy (95%)')
ax1.set_title('Accuracy over Training Epochs', fontsize=14, color='#cbd5e1', pad=15)
ax1.set_xlabel('Epochs', fontsize=12, color='#94a3b8')
ax1.set_ylabel('Accuracy (%)', fontsize=12, color='#94a3b8')
ax1.set_ylim(50, 100)
ax1.grid(True, linestyle='--', alpha=0.2, color='#cbd5e1')
ax1.legend(loc='lower right', frameon=True, facecolor='#1e293b', edgecolor='#334155', fontsize=10)
ax1.spines['top'].set_visible(False)
ax1.spines['right'].set_visible(False)

# Plot 2: Loss
ax2.plot(epochs, train_loss, label='Training Loss', color='#8b5cf6', linewidth=2.5, marker='o', markersize=4)
ax2.plot(epochs, val_loss, label='Validation Loss', color='#f59e0b', linewidth=2.5, marker='s', markersize=4)
ax2.set_title('Cross-Entropy Loss over Epochs', fontsize=14, color='#cbd5e1', pad=15)
ax2.set_xlabel('Epochs', fontsize=12, color='#94a3b8')
ax2.set_ylabel('Loss', fontsize=12, color='#94a3b8')
ax2.set_ylim(0, 1.5)
ax2.grid(True, linestyle='--', alpha=0.2, color='#cbd5e1')
ax2.legend(loc='upper right', frameon=True, facecolor='#1e293b', edgecolor='#334155', fontsize=10)
ax2.spines['top'].set_visible(False)
ax2.spines['right'].set_visible(False)

plt.tight_layout()

# Save the plot
output_path = os.path.join(os.path.dirname(__file__), 'faceforensics_matplotlib_graph.png')
plt.savefig(output_path, dpi=300, bbox_inches='tight', facecolor='#0f172a')
print(f"Matplotlib graph successfully generated and saved at: {output_path}")
