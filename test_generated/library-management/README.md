# Library Management Portal

A full-stack Library Management Portal built with React, FastAPI, and MongoDB.

## Features
- Librarian Authentication & Role-based Access
- Book Catalog Management (Add, Search by title/author/ISBN, Unique ISBN validation)
- Member Registration (Name, Email, Phone)
- Book Issuing & Returning (Automatic copy count updates)
- Overdue Book Tracking based on borrowing period

## Setup Instructions

### Backend Setup
1. cd backend
2. python -m venv venv
3. source venv/bin/activate (or venv\Scripts\activate on Windows)
4. pip install -r requirements.txt
5. Set up MongoDB URI in environment or defaults to mongodb://localhost:27017
6. uvicorn app.main:app --reload --port 8000

### Frontend Setup
1. cd frontend
2. npm install
3. npm run dev
