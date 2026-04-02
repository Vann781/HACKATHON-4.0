# SAMADHANAM - AI-Driven Civic Issue Reporting & Resolution Platform

A comprehensive civic issue reporting and resolution platform with AI-powered classification, real-time tracking, and multi-tier governance hierarchy.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
├─────────────┬─────────────────┬─────────────────────────────────┤
│   Web App   │   Mobile App    │        External Services        │
│   (React)   │   (Flutter)     │    (Mapbox, Twilio, FCM)       │
└──────┬──────┴────────┬────────┴─────────────────────────────────┘
       │               │
       ▼               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway (Nginx)                       │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Backend (Node.js)                        │
│  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌─────────────────────┐  │
│  │  Auth   │ │Complaints│ │Analytics│ │    Admin Panel      │  │
│  │  (JWT)  │ │  (CRUD)  │ │         │ │  (User/SLA Config)  │  │
│  └─────────┘ └──────────┘ └─────────┘ └─────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AI/ML Service (FastAPI)                      │
│  ┌──────────────┐ ┌────────────┐ ┌─────────────────────────┐   │
│  │Issue Classify│ │  Translate │ │    NLP Chatbot          │   │
│  │   (Image+    │ │  (Multi-   │ │  (Grievance Assistant)  │   │
│  │    Text)     │ │  language) │ │                         │   │
│  └──────────────┘ └────────────┘ └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Data Layer                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐ │
│  │ MongoDB  │  │  Redis   │  │   AWS    │  │   Mapbox       │ │
│  │(Primary) │  │(Cache/   │  │   S3     │  │   (Geocoding)  │ │
│  │          │  │  Queue)  │  │(Media)   │  │                │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
SAMADHA/
├── samadhanam-backend/          # Node.js/Express API
├── samadhanam-ai/               # Python FastAPI ML Service
├── samadhanam-web/              # React Web Application
├── samadhanam-mobile/           # Flutter Mobile App
├── docker-compose.yml           # Container orchestration
├── nginx.conf                   # Reverse proxy config
└── .env.example                 # Environment template
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- Python 3.11+ (for local development)
- Flutter SDK (for mobile development)

### Using Docker (Recommended)

```bash
# Clone and setup
cp .env.example .env
# Edit .env with your credentials

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Local Development

#### Backend
```bash
cd samadhanam-backend
npm install
npm run dev
```

#### AI Service
```bash
cd samadhanam-ai
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### Web App
```bash
cd samadhanam-web
npm install
npm run dev
```

#### Mobile App
```bash
cd samadhanam-mobile
flutter pub get
flutter run
```

## Features

### User Roles
- **Citizen**: Submit issues, track status, receive updates
- **Field Official**: View assigned issues, update status
- **District Authority**: Manage district issues, view analytics
- **State Authority**: State-wide oversight and analytics
- **Super Admin**: System configuration, user management

### Core Features
- Geotagged issue reporting with photo/video
- AI-powered issue classification
- SLA-based auto-escalation
- Real-time notifications (Push/SMS)
- Interactive heatmap analytics
- Multilingual chatbot support
- Anonymous reporting option

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Complaints
- `POST /api/complaints` - Create new complaint
- `GET /api/complaints` - List complaints (with filters)
- `GET /api/complaints/:id` - Get complaint details
- `PUT /api/complaints/:id` - Update complaint
- `POST /api/complaints/:id/media` - Upload media

### Analytics
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/heatmap` - Heatmap data
- `GET /api/analytics/trends` - Trend analysis

### AI Service
- `POST /ai/classify` - Classify issue
- `POST /ai/verify` - Verify duplicate
- `POST /ai/translate` - Translate text
- `POST /ai/chat` - Chatbot interaction

## Tech Stack

### Backend
- Node.js 20 + Express
- MongoDB 7 with Mongoose
- Redis 7 for caching
- JWT authentication
- Socket.io for real-time

### AI/ML
- Python 3.11 + FastAPI
- TensorFlow/PyTorch for ML
- Redis for job queue
- Transformers for NLP

### Frontend
- React 18 + Vite
- TailwindCSS
- Zustand for state
- React Query

### Mobile
- Flutter 3.x
- BLoC pattern
- Dio for HTTP
- Firebase Cloud Messaging

## Environment Variables

See `.env.example` for all required environment variables.

## License

MIT License - See LICENSE file
