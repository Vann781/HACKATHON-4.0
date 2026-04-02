import io
from PIL import Image
import numpy as np
from typing import List, Tuple

class ImagePreprocessor:
    def __init__(self):
        self.target_size = (224, 224)
        self.normalize_mean = [0.485, 0.456, 0.406]
        self.normalize_std = [0.229, 0.224, 0.225]
    
    def load_image(self, image_bytes: bytes) -> Image.Image:
        img = Image.open(io.BytesIO(image_bytes))
        if img.mode != 'RGB':
            img = img.convert('RGB')
        return img
    
    def resize_image(self, image: Image.Image, size: Tuple[int, int] = None) -> Image.Image:
        size = size or self.target_size
        return image.resize(size, Image.Resampling.LANCZOS)
    
    def preprocess(self, image_bytes: bytes) -> np.ndarray:
        image = self.load_image(image_bytes)
        image = self.resize_image(image)
        image_array = np.array(image).astype(np.float32) / 255.0
        
        for i in range(3):
            image_array[:, :, i] = (image_array[:, :, i] - self.normalize_mean[i]) / self.normalize_std[i]
        
        return image_array
    
    def preprocess_batch(self, images: List[bytes]) -> np.ndarray:
        processed = [self.preprocess(img) for img in images]
        return np.stack(processed, axis=0)
    
    def extract_features(self, image: Image.Image) -> np.ndarray:
        from PIL import ImageFilter
        import torch
        
        gray = image.convert('L')
        edges = gray.filter(ImageFilter.FIND_EDGES)
        return np.array(edges)
    
    def strip_exif(self, image_bytes: bytes) -> bytes:
        img = Image.open(io.BytesIO(image_bytes))
        output = io.BytesIO()
        img.save(output, format=img.format or 'JPEG')
        return output.getvalue()
