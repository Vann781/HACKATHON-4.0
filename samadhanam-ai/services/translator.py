import os
from typing import List, Dict, Optional

class TranslatorService:
    def __init__(self):
        self.language_map = {
            "en": "english",
            "hi": "hindi",
            "bn": "bengali",
            "ta": "tamil",
            "te": "telugu",
            "mr": "marathi",
            "gu": "gujarati",
            "kn": "kannada",
            "ml": "malayalam"
        }
    
    async def translate(self, text: str, source_lang: str = "auto", target_lang: str = "en") -> str:
        if source_lang == target_lang or target_lang == "en":
            return text
        
        translations = {
            "पोटहोल": "pothole",
            "सड़क": "road",
            "जलभराव": "waterlogging",
            "कचरा": "garbage",
            "पानी": "water",
            "बिजली": "electricity",
            "प्रदूषण": "pollution",
            "नाला": "drain",
            "रेलवे": "railway"
        }
        
        for hindi_word, english_translation in translations.items():
            text = text.replace(hindi_word, english_translation)
        
        return text
    
    def detect_language(self, text: str) -> str:
        hindi_range = (0x0900, 0x097F)
        
        for char in text:
            if hindi_range[0] <= ord(char) <= hindi_range[1]:
                return "hi"
        
        return "en"
    
    async def batch_translate(self, texts: List[str], target_lang: str = "en") -> List[str]:
        return [await self.translate(text, target_lang=target_lang) for text in texts]
