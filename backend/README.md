# Atlas Backend

This is the backend for the Atlas project (Phase 1).

## Tech Stack
- Node.js
- Express.js
- Prisma
- PostgreSQL

## Setup

1. Copy `.env.example` to `.env` and update the environment variables.
2. Run `npm install`.
3. Run `npx prisma generate` to generate the Prisma client (requires database connection).
4. Run `npm run dev` to start the development server.

## Scripts
- `npm run dev`: Starts the server using nodemon
- `npm start`: Starts the server in production mode
- `npm run lint`: Runs ESLint
- `npm run format`: Runs Prettier