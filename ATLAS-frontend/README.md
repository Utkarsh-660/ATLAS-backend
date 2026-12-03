# IPU Atlas frontend

React + Vite frontend for the ATLAS backend.

## Run locally

1. Start the backend on port `8000`.
2. Copy `.env.example` to `.env` if the backend uses a different URL.
3. Run `npm install`, then `npm run dev`.
4. Open `http://localhost:5173`.

The backend must allow the frontend origin in `CORS_ORIGIN`. Authentication
uses the backend's HTTP-only cookies. Student profiles use the backend branch
values `AI-ML`, `IIOT`, `AI-DS`, and `AR`, with semesters 1–8.

The dashboard reads subjects from `/api/v1/subject`, unit PDFs from
`/api/v1/units`, and topic/video resources from `/api/v1/topic`.
