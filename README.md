# Shan Portfolio — Full-Stack Architecture

This repository is organized into two independent applications:

- **`frontend/`** — Existing Next.js 16 (App Router, React 19, TypeScript) portfolio application running on `http://localhost:3000`.
- **`backend/`** — Standalone Node.js + TypeScript + Express.js API foundation running on `http://localhost:5000`.

---

## Project Structure

```text
project-root/
├── frontend/                  # Existing Next.js portfolio app
│   ├── src/
│   │   ├── app/               # App Router pages (/, /blog, /blog/[slug], /login-page)
│   │   ├── components/        # Layout, sections, blog, shared, and UI components
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── types/
│   ├── public/                # Static assets, images, vendor CSS/JS
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
│
├── backend/                   # Node.js + TypeScript + Express foundation
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts         # Dotenv loading & Zod environment validation
│   │   ├── controllers/
│   │   │   └── health.controller.ts
│   │   ├── routes/
│   │   │   └── health.routes.ts
│   │   ├── middlewares/
│   │   │   └── error.middleware.ts
│   │   ├── services/          # Future business logic
│   │   ├── utils/             # Future shared helpers
│   │   ├── app.ts             # Express app, middleware, and route setup
│   │   └── server.ts          # HTTP server startup & graceful shutdown
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 20`
- **npm** `>= 10`

---

## Installation

Install dependencies independently for each app:

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

---

## Environment Setup

### Backend

Copy the example environment file inside `backend/`:

```bash
cd backend
cp .env.example .env
```

Default variables in `backend/.env.example`:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Future integrations (optional for now)
DATABASE_URL=

REDIS_URL=
```

- `DATABASE_URL` is the Aiven PostgreSQL connection URI (keep `?sslmode=require` from Aiven Console).
- `REDIS_URL` is a placeholder for future Redis caching integration.
- `REDIS_URL` is not required to start the backend right now.

---

## Running Both Applications

Run each app in its own terminal so both run simultaneously without port conflicts.

### Frontend (`http://localhost:3000`)

```bash
cd frontend
npm run dev
```

### Backend (`http://localhost:5000`)

```bash
cd backend
npm run dev
```

---

## Health-Check API

- **URL:** `GET http://localhost:5000/api/health`

Example test with `curl`:

```bash
curl http://localhost:5000/api/health
```

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Backend is running successfully",
  "service": "backend",
  "status": "healthy",
  "environment": "development",
  "timestamp": "2026-12-21T10:00:00.000Z",
  "uptime": 12.34
}
```

---

## Build, Start & Type-Check Commands

### Frontend

```bash
cd frontend
npm run typecheck   # TypeScript check
npm run build       # Production Next.js build
npm run start       # Start production server on port 3000
npm run lint        # Run lint script
```

### Backend

```bash
cd backend
npm run typecheck   # TypeScript check
npm run build       # Compile TypeScript to backend/dist/
npm run start       # Run compiled server (node dist/server.js) on port 5000
```

---

## Troubleshooting

- **Port already in use (`EADDRINUSE`)**: Stop the process using port `3000` (frontend) or `5000` (backend), or update `PORT` in `backend/.env`.
- **CORS error from frontend**: Verify `FRONTEND_URL` in `backend/.env` matches the exact origin of the running frontend (default `http://localhost:3000`).
- **Missing compiled output on `npm run start`**: Run `npm run build` inside `backend/` before `npm run start` so `dist/server.js` exists.
- **Hidden terminal login route (`/login-page`)**: Press `Ctrl + Shift + A` outside form inputs on the frontend to unlock and navigate to `/login-page`.
