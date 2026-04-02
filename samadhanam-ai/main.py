from fastapi import FastAPI, File, UploadForm, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import hashlib
import io

from routers.classify import router as classify_router
from routers.verify import router as verify_router
from routers.predict import router as predict_router
from services.nlp_chatbot import ChatbotService

app = FastAPI(
    title="SAMADHANAM AI Service",
    description="AI Classification and NLP services for Civic Issue Reporting",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(classify_router, prefix="/classify", tags=["Classification"])
app.include_router(verify_router, prefix="/verify", tags=["Verification"])
app.include_router(predict_router, prefix="/predict", tags=["Predictions"])

chatbot_service = ChatbotService()

class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    conversation_history: Optional[List[dict]] = []

class ChatResponse(BaseModel):
    response: str
    language: str
    suggested_actions: Optional[List[str]] = []

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        response = await chatbot_service.get_response(
            message=request.message,
            language=request.language,
            history=request.conversation_history
        )
        return ChatResponse(**response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class TranslateRequest(BaseModel):
    text: str
    target_lang: str = "en"
    source_lang: str = "auto"

class TranslateResponse(BaseModel):
    translated_text: str
    source_lang: str
    target_lang: str

@app.post("/translate", response_model=TranslateResponse)
async def translate(request: TranslateRequest):
    from services.translator import TranslatorService
    translator = TranslatorService()
    
    translated = await translator.translate(
        text=request.text,
        source_lang=request.source_lang,
        target_lang=request.target_lang
    )
    
    return TranslateResponse(
        translated_text=translated,
        source_lang=request.source_lang,
        target_lang=request.target_lang
    )

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "samadhanam-ai"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
