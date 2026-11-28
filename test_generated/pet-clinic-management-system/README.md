# Pet Clinic Management System

Full-stack web application for managing a veterinary clinic with role-based access for Veterinarians and Receptionists.

## Technology Stack
- **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons
- **Backend**: FastAPI (Python) + Motor (Async MongoDB Driver) + PyJWT + Pydantic
- **Database**: MongoDB

## Quick Start with Docker or Manual Setup

### Backend Setup
1. cd backend
2. pip install -r requirements.txt
3. Copy `.env.example` to `.env` and configure `MONGO_URL` and `JWT_SECRET`.
4. uvicorn app.main:app --reload --port 8000

### Frontend Setup
1. cd frontend
2. npm install
3. Copy `.env.example` to `.env` and configure `VITE_API_URL`.
4. npm run dev

## Default Users Seeded on Startup
- **Receptionist**: `receptionist@petclinic.com` / `password123`
- **Veterinarian**: `vet@petclinic.com` / `password123`
