# Personal Expense Tracker — Frontend

React + TypeScript + Vite personal finance UI. Uses in-memory mock data and is structured for future NestJS API integration.

## Run

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (default `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Environment

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` when the backend is available.

## Auth (mock)

Login and registration validate forms and store a mock JWT in `sessionStorage` only — no real API calls yet.