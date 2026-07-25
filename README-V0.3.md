# SmartClaim AI v0.3 — Enterprise UI

This release upgrades the working v0.2 prototype into a multi-page insurance operations interface.

## New in v0.3
- Enterprise sidebar and responsive top navigation
- Separate Dashboard, Claims, New Claim, Customers, Vehicles, AI, Reports, and Settings routes
- KPI cards and interactive Recharts visualizations
- Searchable claims queue
- In-table AI risk analysis panel
- Structured claim registration form
- Responsive desktop/tablet/mobile layout
- Existing FastAPI, SQLite, and risk engine preserved

## Run backend
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Run frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173
