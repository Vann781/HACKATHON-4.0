# SAMADHANAM AI Service

Python FastAPI ML microservice for AI-powered issue classification.

## Setup

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Endpoints

- `POST /classify` - Classify civic issue from image/text
- `POST /verify` - Check for duplicate issues
- `POST /translate` - Translate text between languages
- `POST /chat` - NLP chatbot for grievance assistance
- `GET /health` - Health check endpoint
