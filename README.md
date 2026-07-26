# SmartClaim AI — v0.3 (Enterprise UI)

A full-stack motor-insurance claim management and AI-powered risk-assessment platform built with **FastAPI** + **React/TypeScript**.

> **Decision-support only** — the AI risk engine assists human reviewers and never makes final claim decisions.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack & Tools](#tech-stack--tools)
- [Project Structure](#project-structure)
- [Backend — API Endpoints](#backend--api-endpoints)
- [Backend — Modules in Detail](#backend--modules-in-detail)
- [Frontend — Pages & Components](#frontend--pages--components)
- [AI Risk Engine — Scoring Rules](#ai-risk-engine--scoring-rules)
- [Setup & Run](#setup--run)
- [Environment Variables](#environment-variables)
- [Sample Test Data](#sample-test-data)
- [Known Errors & Issues](#known-errors--issues)
- [Roadmap](#roadmap)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   Frontend                      │
│       React 19 · TypeScript · Vite · Recharts   │
│       http://localhost:5173                      │
└──────────────────┬──────────────────────────────┘
                   │  REST (JSON)
                   ▼
┌─────────────────────────────────────────────────┐
│                   Backend                       │
│       FastAPI · SQLAlchemy · Pydantic           │
│       http://localhost:8000                     │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│               Database                          │
│   SQLite (default)  ·  PostgreSQL (optional)    │
└─────────────────────────────────────────────────┘
```

---

## Tech Stack & Tools

### Backend

| Tool / Library          | Version  | Purpose                                      |
|-------------------------|----------|----------------------------------------------|
| **Python**              | 3.10+    | Runtime language                              |
| **FastAPI**             | latest   | REST API framework with auto Swagger docs     |
| **Uvicorn**             | latest   | ASGI server with hot reload support           |
| **SQLAlchemy**          | latest   | ORM — models, queries, migrations             |
| **Pydantic**            | v2       | Request/response validation & serialization   |
| **python-dotenv**       | latest   | `.env` file loading for local development     |
| **psycopg[binary]**     | latest   | PostgreSQL adapter (optional, for production) |
| **SQLite**              | built-in | Default database — zero-config, file-based    |

### Frontend

| Tool / Library          | Version  | Purpose                                      |
|-------------------------|----------|----------------------------------------------|
| **React**               | 19.0     | UI component library                          |
| **TypeScript**          | 5.7      | Static typing for JavaScript                  |
| **Vite**                | 6.2      | Build tool & dev server with HMR              |
| **React Router DOM**    | 7.6      | Client-side routing (8 routes)                |
| **Recharts**            | 2.15     | Chart library (Area chart, Pie/Donut chart)   |
| **Lucide React**        | 0.468    | Icon library (30+ icons used)                 |
| **@vitejs/plugin-react**| 4.4      | Vite React plugin (JSX transform)             |

### DevOps / Tooling

| Tool                    | Purpose                                       |
|-------------------------|-----------------------------------------------|
| **npm**                 | Frontend package manager                      |
| **pip / venv**          | Backend dependency management                 |
| **Swagger UI**          | Auto-generated API docs at `/docs`            |
| **CORS Middleware**     | Cross-origin requests (ports 5173, 5174)      |

---

## Project Structure

```
smartclaim-ai-v0.3/
│
├── backend/
│   ├── .env.example            # Environment variable template
│   ├── requirements.txt        # Python dependencies (6 packages)
│   ├── sample_claim.json       # Example claim payload for testing
│   ├── smartclaim.db           # SQLite database (auto-created)
│   └── app/
│       ├── __init__.py         # Package marker
│       ├── main.py             # FastAPI app, CORS, all route handlers
│       ├── models.py           # SQLAlchemy ORM models (Claim, ClaimAnalysis)
│       ├── schemas.py          # Pydantic request/response schemas
│       ├── database.py         # Engine, session factory, get_db dependency
│       └── risk_engine.py      # Rule-based risk scoring engine
│
├── frontend/
│   ├── index.html              # Vite HTML entry point
│   ├── package.json            # Node dependencies & scripts
│   ├── vite.config.ts          # Vite config (port 5173)
│   ├── tsconfig.json           # TypeScript base config
│   ├── tsconfig.app.json       # App-specific TS config
│   ├── tsconfig.node.json      # Node-specific TS config
│   └── src/
│       ├── main.tsx            # React entry — BrowserRouter + StrictMode
│       ├── App.tsx             # Root component — routes + global state
│       ├── api.ts              # Fetch wrapper — ge## Backend — API Endpoints

| Method | Endpoint                        | Description                        | Status Code |
|--------|----------------------------------|------------------------------------|-------------|
| GET    | `/`                              | Project info & docs link           | 200         |
| GET    | `/health`                        | Health check                       | 200         |
| POST   | `/auth/login`                    | Get JWT access token               | 200 / 401   |
| GET    | `/auth/me`                       | Get current authenticated user     | 200 / 401   |
| POST   | `/customers`                     | Register a new customer            | 201         |
| GET    | `/customers`                     | List all customers                 | 200         |
| POST   | `/vehicles`                      | Register a new vehicle             | 201         |
| GET    | `/vehicles`                      | List all vehicles                  | 200         |
| POST   | `/claims`                        | Create a new insurance claim       | 201         |
| GET    | `/claims`                        | List all claims (paginated)        | 200         |
| GET    | `/claims/{claim_id}`             | Get a single claim by ID           | 200 / 404   |
| POST   | `/claims/{claim_id}/analyze`     | Run AI risk analysis on a claim    | 200 / 404   |
| GET    | `/claims/{claim_id}/analyses`    | List all analyses for a claim      | 200 / 404   |

### Request / Response Schemas

**`ClaimCreate`** (POST `/claims` body):
```json
{
  "customer_id": "int (required)",
  "vehicle_id": "int (required)",
  "policy_number": "string (2–60 chars, required)",
  "claim_amount": "float (> 0, required)",
  "previous_claims": "int (>= 0, default 0)",
  "policy_age_days": "int (>= 0, required)",
  "accident_type": "collision | theft | fire | total_loss | glass | other",
  "police_report": "bool (default false)",
  "photos_attached": "bool (default false)",
  "accident_at": "datetime | null",
  "description": "string | null (max 3000 chars)"
}
```

**`ClaimRead`** — returns all fields above plus `id`, `status`, `created_at`, `customer` object, and `vehicle` object.

**`AnalysisRead`** — returns `id`, `claim_id`, `risk_score`, `risk_level`, `recommendation`, `reasons[]`, `created_at`.

---

## Backend — Modules in Detail

### `database.py`
- Creates a SQLAlchemy engine from `DATABASE_URL` env var.
- Defaults to `sqlite:///./smartclaim.db`.
- `check_same_thread=False` for SQLite compatibility.
- `pool_pre_ping=True` for connection health checks.
- Provides `get_db()` dependency for FastAPI injection.

### `models.py`
- **`User`** — Admin/reviewer accounts with hashed passwords.
- **`Customer`** — Policyholders with basic contact info.
- **`Vehicle`** — Registered vehicles linked to a customer.
- **`Claim`** — Core claim record linked to Customer and Vehicle.
- **`ClaimAnalysis`** — linked to `Claim` via foreign key; stores `risk_score`, `risk_level`, `recommendation`, `reasons_json`.
- Cascade delete: deleting a claim removes all its analyses.

### `schemas.py`
- `ClaimCreate` — Pydantic model with field validations (min/max length, ranges).
- `ClaimRead` — `from_attributes=True` for ORM compatibility.
- `AnalysisRead` — deserializes `reasons` from JSON string to list.
- `AccidentType` — Literal type with 6 allowed values.

### `risk_engine.py`
- Pure-function scoring engine, no ML model.
- Base score starts at `5` and adds points per rule.
- Score capped at `100`.
- Three risk levels: `low` (< 35), `medium` (35–64), `high` (≥ 65).
- High-risk claims auto-set to `needs_review` status.

### `main.py`
- Uses `lifespan` context manager for table creation at startup (and creating a default admin user).
- Protects endpoints via `get_current_user` dependency.
- CORS allows ports `5173` and `5174` on localhost.
- Analysis endpoint: runs risk engine → saves result → updates claim status if high risk.

---

## Frontend — Pages & Components

### `AppLayout.tsx` — Shell Component
- **Sidebar**: 8-item navigation (Dashboard, Claims, New Claim, Customers, Vehicles, AI, Reports, Settings).
- **Topbar**: dynamic page title, search box, user profile with dropdown (logout).
- **Error bar**: shows backend connection errors with helpful message.

### `Login.tsx` — Authentication
- Custom login screen capturing JWT access tokens and setting them in `AuthContext`.

### `Dashboard.tsx` — Overview Page
- **4 KPI cards**: Total claims, Pending review, High-risk flags, Claimed value (EGP).
- **Area chart** (Recharts): 6-month claims volume trend with gradient fill.
- **Donut/Pie chart** (Recharts): Claim status distribution.
- **Recent claims table**: Last 5 claims with status badges.

### `Claims.tsx` — Claims Queue
- **Search**: filters by customer name, policy number, vehicle brand/model.
- **Table columns**: Claim ID, Customer & Policy, Vehicle, Accident type, Amount, Status, Actions.
- **Inline AI analysis**: click "Analyze" → drawer slides in with risk score, level, recommendation, reasons.

### `NewClaim.tsx` — Claim Registration Form
- **Customer & Vehicle Selection**: Dropdowns to select existing relationships.
- **Fields**: claim amount, previous claims, policy age, accident type, description, police report checkbox, photos checkbox.
- **Side panel**: "Before submitting" checklist for the reviewer.

### `ClaimDetails.tsx` — Full Claim View
- **Header**: claim reference, status badge, registration date, "Run AI Analysis" button.
- **4 detail sections**: Customer Info, Vehicle Info, Accident Info, Documents & Attachments.
- **AI Analysis panel**: risk score circle, risk level label, recommendation, reasons list.

### `Customers.tsx` & `Vehicles.tsx`
- Searchable data tables for relational entities.
- Inline modals for creating new customers and registering vehicles.

### `api.ts` — API Client
- Base URL: `http://127.0.0.1:8000`.
- Automatically injects JWT Bearer token into all requests.
- Error handling: parses `detail` from JSON error responses.

---

## AI Risk Engine — Scoring Rules

| Rule                              | Condition                   | Points | Risk Indicator                                    |
|-----------------------------------|-----------------------------|--------|---------------------------------------------------|
| Very high claim amount            | ≥ 200,000 EGP              | +30    | Very high claim amount                            |
| High claim amount                 | ≥ 100,000 EGP              | +20    | High claim amount                                 |
| Medium claim amount               | ≥ 50,000 EGP               | +10    | Claim amount above the prototype review threshold |
| Heavy claim history               | ≥ 4 previous claims         | +25    | Four or more previous claims                      |
| Multiple claims                   | ≥ 2 previous claims         | +15    | Multiple previous claims                          |
| Single prior claim                | = 1 previous claim          | +5     | One previous claim                                |
| Very new policy                   | < 30 days old               | +25    | Claim submitted within 30 days of policy start    |
| Recent policy                     | < 90 days old               | +15    | Recently issued policy                            |
| Newer policy                      | < 180 days old              | +8     | Policy is less than six months old                |
| No police report                  | `police_report = false`     | +10    | Police report not attached                        |
| No damage photos                  | `photos_attached = false`   | +10    | Damage photos not attached                        |
| Theft claim                       | `accident_type = theft`     | +15    | Theft claims require additional verification      |
| Total loss claim                  | `accident_type = total_loss`| +20    | Total-loss claim requires specialist review       |
| Fire claim                        | `accident_type = fire`      | +10    | Fire claim requires additional documentation      |

**Risk levels**: `low` (0–34) → Normal queue · `medium` (35–64) → Standard review · `high` (65–100) → Priority manual review

---

## Setup & Run

### Prerequisites

| Tool       | Required Version | Check Command         |
|------------|------------------|-----------------------|
| Python     | 3.10+            | `python --version`    |
| Node.js    | 18+              | `node --version`      |
| npm        | 9+               | `npm --version`       |
| Docker     | latest           | `docker --version`    |

### 1. Clone the Repository

To get started, clone the repository to your local machine:

```bash
git clone https://github.com/khaled-dotcom/orient.git
cd orient
```

### 2. Run with Docker (Recommended)

The easiest way to get the project running is using Docker Compose:

```bash
docker-compose up --build
```

The application will be available at:
- **UI**: http://localhost
- **API Docs**: http://localhost/api/docs

> **Note:** Login using `admin` / `password`.

### 3. Run Locally (Without Docker)

#### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API is now live at:
- **Swagger docs**: http://127.0.0.1:8000/docs
- **Health check**: http://127.0.0.1:8000/health

#### Frontend Setup

Open a **second terminal**:

```powershell
cd frontend
npm install
npm run dev
```

The UI is now live at: http://localhost:5173

> **Note:** Login using `admin` / `password`.

---

## Environment Variables

| Variable        | Default                        | Description                             |
|-----------------|--------------------------------|-----------------------------------------|
| `DATABASE_URL`  | `sqlite:///./smartclaim.db`    | Database connection string              |

Create a `.env` file in `backend/` (see `.env.example`):

```env
# Local prototype:
DATABASE_URL=sqlite:///./smartclaim.db

# PostgreSQL example:
# DATABASE_URL=postgresql+psycopg://postgres:password@localhost:5432/smartclaim
```

---

## Sample Test Data

First create a Customer and a Vehicle in the UI. Then use this payload to test `POST /claims` via Swagger:

```json
{
  "customer_id": 1,
  "vehicle_id": 1,
  "policy_number": "POL-2026-1001",
  "claim_amount": 125000,
  "previous_claims": 3,
  "policy_age_days": 42,
  "accident_type": "collision",
  "police_report": true,
  "photos_attached": true,
  "description": "Front bumper and left headlight damage after a collision."
}
```

**Expected analysis result**: risk score ≈ 55 (medium), flagged for "High claim amount", "Multiple previous claims", "Recently issued policy".

---

## Known Errors & Issues

> **Update (v0.4.0):** The app is now fully secured with JWT authentication and runs on a robust relational database schema (`Customers` 1:N `Vehicles` 1:N `Claims`).

---

## Roadmap

| Version | Planned Features                                                                  | Status |
|---------|-----------------------------------------------------------------------------------|--------|
| **v0.3**| Frontend + Backend Integration, Enterprise UI, Full Claim Details                 | ✅ Done |
| **v0.4**| Authentication, Customer profiles, vehicle records, policy history, pagination    | ✅ Done |
| **v0.5**| Dedicated AI workspace, ML model integration, batch analysis                      | 🏗️ Next |
| **v0.6**| Role-based access, audit logging                                                  | 🗓️ Plan |
| **v0.7**| Executive reports, PDF exports, printable claim summaries                         | 🗓️ Plan |
| **v0.8**| Branding, user management, permissions, external integrations                     | 🗓️ Plan |

---

## License

This is a prototype project for educational and demonstration purposes.
