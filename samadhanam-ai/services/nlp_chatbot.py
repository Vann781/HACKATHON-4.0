import os
from typing import List, Dict, Optional

class ChatbotService:
    def __init__(self):
        self.context = {
            "greetings": ["hello", "hi", "namaste", "नमस्ते", "hey"],
            "farewells": ["bye", "goodbye", "dhanyavaad", "धन्यवाद"],
            "complaint_keywords": ["complaint", "report", "issue", "problem", "shikayat", "शिकायत"],
            "status_keywords": ["status", "track", "check", "progress", "halaat", "हालत"],
            "help_keywords": ["help", "support", "guide", "madad", "मदद"]
        }
        
        self.response_templates = {
            "greeting": {
                "en": "Hello! Welcome to SAMADHANAM. How can I help you today?",
                "hi": "नमस्ते! सहायता में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूं?",
                "bn": "নমস্কার! স্বাগতম। আমি কীভাবে আপনাকে সাহায্য করতে পারি?"
            },
            "complaint_guide": {
                "en": "To file a complaint: 1. Click 'Report Issue' 2. Upload a photo 3. Add location 4. Describe the problem 5. Submit. You'll get a unique Complaint ID.",
                "hi": "शिकायत दर्ज करने के लिए: 1. 'समस्या रिपोर्ट करें' पर क्लिक करें 2. फोटो अपलोड करें 3. स्थान जोड़ें 4. समस्या का वर्णन करें 5. सबमिट करें।"
            },
            "track_status": {
                "en": "Track your complaint using your Complaint ID. Visit the 'Track' page and enter your ID to see real-time status updates.",
                "hi": "अपनी शिकायत की स्थिति जानने के लिए अपना Complaint ID उपयोग करें।"
            },
            "default": {
                "en": "I'm here to help with SAMADHANAM. You can report civic issues, track complaints, or get information about government services.",
                "hi": "मैं सहायता के लिए यहां हूं। आप नागरिक समस्याएं रिपोर्ट कर सकते हैं, शिकायतों को ट्रैक कर सकते हैं।"
            }
        }
    
    async def get_response(self, message: str, language: str = "en", history: Optional[List[Dict]] = None) -> Dict:
        message_lower = message.lower()
        
        detected_lang = self.detect_language(message)
        response_lang = detected_lang if detected_lang != "en" else language
        
        response_type = self.determine_intent(message_lower)
        
        if response_type == "greeting":
            response = self.response_templates["greeting"].get(response_lang, self.response_templates["greeting"]["en"])
            suggested = ["How to file a complaint?", "Track my complaint"]
        elif response_type == "complaint":
            response = self.response_templates["complaint_guide"].get(response_lang, self.response_templates["complaint_guide"]["en"])
            suggested = ["Report an issue", "View my complaints"]
        elif response_type == "status":
            response = self.response_templates["track_status"].get(response_lang, self.response_templates["track_status"]["en"])
            suggested = ["File new complaint", "View dashboard"]
        else:
            response = self.response_templates["default"].get(response_lang, self.response_templates["default"]["en"])
            suggested = ["File a complaint", "Track complaint", "Get help"]
        
        return {
            "response": response,
            "language": response_lang,
            "suggested_actions": suggested
        }
    
    def detect_language(self, text: str) -> str:
        hindi_chars = sum(1 for c in text if '\u0900' <= c <= '\u097F')
        bengali_chars = sum(1 for c in text if '\u0980' <= c <= '\u09FF')
        
        if hindi_chars > 2:
            return "hi"
        if bengali_chars > 2:
            return "bn"
        return "en"
    
    def determine_intent(self, message: str) -> str:
        for keyword in self.context["greetings"]:
            if keyword in message:
                return "greeting"
        
        for keyword in self.context["complaint_keywords"]:
            if keyword in message:
                return "complaint"
        
        for keyword in self.context["status_keywords"]:
            if keyword in message:
                return "status"
        
        return "default"
