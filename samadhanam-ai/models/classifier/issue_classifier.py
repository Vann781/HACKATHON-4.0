import torch
import torch.nn as nn
from typing import List, Dict

class SimpleClassifier(nn.Module):
    def __init__(self, input_size=512, num_classes=8):
        super().__init__()
        self.fc = nn.Sequential(
            nn.Linear(input_size, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_classes)
        )
    
    def forward(self, x):
        return self.fc(x)

class IssueClassifier:
    def __init__(self):
        self.categories = ['road', 'drainage', 'water', 'sanitation', 'railway', 'electricity', 'pollution', 'other']
        self.model = None
        self.loaded = False
    
    def load_model(self):
        if not self.loaded:
            self.model = SimpleClassifier()
            self.model.eval()
            self.loaded = True
    
    def predict(self, features) -> Dict:
        self.load_model()
        with torch.no_grad():
            logits = self.model(features)
            probs = torch.softmax(logits, dim=1)
            confidence, predicted = torch.max(probs, 1)
            
            return {
                'category': self.categories[predicted.item()],
                'confidence': confidence.item()
            }
