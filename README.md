# NearMe Clinic

A clinic-discovery and appointment-booking web application.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + React + TypeScript + Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB Atlas + Mongoose |
| Validation | Zod |
| AI | Google Gemini (server-side adapter) |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key (optional — app works without AI)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with your values
npm install
npm run dev
```

Frontend runs at: http://localhost:3000  
Backend runs at:  http://localhost:5000

### Seed database

```bash
cd backend
npm run seed
```

## Environment variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb+srv://...
CORS_ORIGIN=http://localhost:3000
GEMINI_API_KEY=your_key_here
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Documentation

See `docs/` for full project blueprint, implementation log, decisions and testing plan.

## Project structure

```
nearme-clinic/
  frontend/   — Next.js web app
  backend/    — Express API
  docs/       — Project documentation
```
