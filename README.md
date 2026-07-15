# Atlas - Phase 1

This is the foundational setup for Phase 1 of the Atlas project.

## Architecture

The project consists of two applications:
1. **Frontend**: Next.js 15, JavaScript, Tailwind CSS, shadcn, React Query, Framer Motion
2. **Backend**: Node.js, Express.js, Prisma, PostgreSQL

## Prerequisites
- Node.js 18+
- PostgreSQL server running locally or via Docker

## Setup Instructions

### 1. Database Setup
Ensure you have a PostgreSQL database available for the backend.

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Update .env with your PostgreSQL DATABASE_URL
npm install
npx prisma db push # Or create initial migration if schema exists
npm run dev
```
The backend will run on `http://localhost:3001`.

### 3. Frontend Setup
```bash
cd frontend
cp .env.local.example .env.local # If available, or create one
# Ensure NEXT_PUBLIC_API_URL is set
npm install
npm run dev
```
The frontend will run on `http://localhost:3000`.

## Testing the Communication
Once both servers are running, the frontend homepage will automatically connect to the backend's `/health` endpoint to verify connectivity.
# Atlas
# Atlas
