import torch
import torch.nn as nn
from typing import List

class FakeDetector(nn.Module):
    def __init__(self, input_size=512):
        super().__init__()
        self.fc = nn.Sequential(
            nn.Linear(input_size, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, 64),
            nn.ReLU(),
            nn.Linear(64, 2)
        )
    
    def forward(self, x):
        return self.fc(x)

class DuplicateDetector:
    def __init__(self):
        self.stored_hashes = set()
        self.model = FakeDetector()
        self.model.eval()
    
    def add_hash(self, hash_str: str):
        self.stored_hashes.add(hash_str)
    
    def is_duplicate(self, hash_str: str) -> bool:
        return hash_str in self.stored_hashes
    
    def check_duplicates(self, hashes: List[str]) -> List[str]:
        return [h for h in hashes if h in self.stored_hashes]
    
    def predict_fake(self, features) -> dict:
        with torch.no_grad():
            logits = self.model(features)
            probs = torch.softmax(logits, dim=1)
            fake_prob = probs[0][1].item()
            
            return {
                'is_fake': fake_prob > 0.5,
                'confidence': fake_prob if fake_prob > 0.5 else 1 - fake_prob
            }
