# SmartClaim AI v0.2

This version contains:

- FastAPI backend
- SQLite database
- React + TypeScript frontend
- Dashboard statistics
- New claim form
- Claims table
- One-click AI analysis
- Explainable risk result

## 1. Run the backend

Open Terminal 1:

```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

Backend:
http://127.0.0.1:8000

## 2. Run the frontend

Open a second terminal in PyCharm:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:
http://127.0.0.1:5173

Keep both terminals running.

## Important

Node.js must be installed for the frontend. Check it with:

```powershell
node --version
npm --version
```

The AI engine in v0.2 is still a transparent rule-based prototype.
It supports employee review and does not make final claim decisions.
