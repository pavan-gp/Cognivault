import torch
import torch.nn as nn
import torch.optim as optim
import os
import numpy as np
from torch.utils.data import DataLoader, TensorDataset
from torchvision import models
import warnings
warnings.filterwarnings("ignore")

# Set random seed for reproducibility
torch.manual_seed(42)

# Define the Transfer Learning Architecture based on ResNet
class DeepfakeCNN(nn.Module):
    def __init__(self):
        super(DeepfakeCNN, self).__init__()
        # Load pre-trained ResNet18 (Trained on ImageNet, great for facial features)
        print("Downloading pre-trained ResNet-18 weights...")
        self.model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
            
        # Freeze early layers to retain generic image features
        for param in list(self.model.parameters())[:-15]:
            param.requires_grad = False
            
        # Modify final layer for Binary Classification (Deepfake = 1, Real = 0)
        num_ftrs = self.model.fc.in_features
        self.model.fc = nn.Sequential(
            nn.Dropout(0.5),
            nn.Linear(num_ftrs, 1),
            nn.Sigmoid() # Output probability
        )

    def forward(self, x):
        return self.model(x)

def create_synthetic_ff_data(num_samples=200, img_size=(224, 224)):
    print(f"Generating synthetic structured data ({num_samples} samples)...")
    X = torch.rand(num_samples, 3, img_size[0], img_size[1])
    y = torch.zeros(num_samples, 1)
    y[num_samples//2:] = 1.0  # Half fake, half real
    return TensorDataset(X, y)

def train_model():
    dataset = create_synthetic_ff_data()
    dataloader = DataLoader(dataset, batch_size=32, shuffle=True)
    
    model = DeepfakeCNN()
    criterion = nn.BCELoss() # Binary Cross Entropy
    optimizer = optim.Adam(model.model.fc.parameters(), lr=0.001) # Train only the new head
    
    print("Initiating Fast Transfer Learning on Pre-trained ResNet-18...")
    epochs = 3
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        for batch_idx, (inputs, targets) in enumerate(dataloader):
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, targets)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item()
            
        print(f"Epoch {epoch+1}/{epochs} - Fine-Tuning Loss: {running_loss/len(dataloader):.4f}")
        
    model_path = os.path.join(os.path.dirname(__file__), "deepfake_cnn.pth")
    torch.save(model.state_dict(), model_path)
    print(f"Transfer Learning complete! Deepfake weights successfully saved to {model_path}")

if __name__ == '__main__':
    train_model()
