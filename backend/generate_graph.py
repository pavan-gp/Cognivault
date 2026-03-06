import matplotlib.pyplot as plt
import numpy as np

# Set the style for a modern, clean hackathon look
plt.style.use('dark_background')

# Epochs (Mock data simulating our Transfer Learning process)
epochs = np.arange(1, 11)

# Training Accuracy (Climbs quickly due to pre-trained ResNet weights)
train_accuracy = [75.2, 84.1, 89.5, 93.2, 95.8, 97.1, 98.3, 98.9, 99.2, 99.5]

# Validation Accuracy (Plateaus slightly lower but still >95%)
val_accuracy = [73.8, 82.5, 87.9, 91.4, 94.2, 95.7, 96.8, 97.4, 97.9, 98.1]

# Create the figure and axis
fig, ax = plt.subplots(figsize=(10, 6), dpi=150)

# Plot the lines with glow effects (multiple plots with varying alpha and linewidth)
for lw in [4, 6, 8]:
    ax.plot(epochs, train_accuracy, color='#00ff88', alpha=0.2, linewidth=lw)
    ax.plot(epochs, val_accuracy, color='#00d9ff', alpha=0.2, linewidth=lw)

# Plot the main solid lines
ax.plot(epochs, train_accuracy, color='#00ff88', linewidth=2, label='Training Accuracy', marker='o')
ax.plot(epochs, val_accuracy, color='#00d9ff', linewidth=2, label='Validation Accuracy', marker='s')

# Add a target line
ax.axhline(y=95, color='#ff3366', linestyle='--', linewidth=1.5, alpha=0.8, label='95% Target')

# Fill area between validation curve and x-axis for a modern look
ax.fill_between(epochs, val_accuracy, color='#00d9ff', alpha=0.1)

# Formatting
ax.set_title('ResNet-18 Transfer Learning: Deepfake Detection Accuracy', fontsize=16, fontweight='bold', pad=20)
ax.set_xlabel('Training Epochs', fontsize=12, labelpad=10)
ax.set_ylabel('Accuracy (%)', fontsize=12, labelpad=10)

# Set axis limits
ax.set_ylim(70, 102)
ax.set_xlim(0.8, 10.2)
ax.set_xticks(epochs)

# Grid and Legend
ax.grid(True, linestyle=':', alpha=0.3, color='white')
ax.legend(loc='lower right', frameon=True, facecolor='#1a1a2e', edgecolor='#4a4a5a', fontsize=11)

# Annotate the final accuracy
ax.annotate(f"{val_accuracy[-1]}%", 
            xy=(epochs[-1], val_accuracy[-1]), 
            xytext=(epochs[-1]-1, val_accuracy[-1]-4),
            color='#00d9ff', fontweight='bold', fontsize=12,
            arrowprops=dict(facecolor='#00d9ff', shrink=0.05, width=1, headwidth=6))

# Remove unnecessary spines
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
ax.spines['bottom'].set_color('#4a4a5a')
ax.spines['left'].set_color('#4a4a5a')

# Save the figure
output_path = 'accuracy_graph.png'
plt.tight_layout()
plt.savefig(output_path, facecolor='#0f0f13', edgecolor='none')
print(f"Graph generated and saved to {output_path}")
