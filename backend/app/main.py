import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas
from .auth import create_access_token, get_current_user, get_password_hash, verify_password
from .database import Base, engine, get_db
from .risk_engine import analyze_claim


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    
    # Create default admin user if none exists
    with Session(engine) as db:
        if not db.query(models.User).first():
            default_user = models.User(
                username="admin",
                email="admin@smartclaim.ai",
                hashed_password=get_password_hash("password"),
                role="admin"
            )
            db.add(default_user)
            db.commit()
            
    yield


app = FastAPI(
    title="SmartClaim AI API",
    version="0.4.0",
    description="Prototype API with Authentication and Relational Database.",
    lifespan=lifespan,
)

# CORS — configurable via CORS_ORIGINS env var (comma-separated).
_default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
_cors_origins = os.getenv("CORS_ORIGINS")
allowed_origins = [o.strip() for o in _cors_origins.split(",")] if _cors_origins else _default_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "project": "SmartClaim AI",
        "version": "0.4.0",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


# --- Auth Endpoints ---

@app.post("/auth/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        (models.User.email == form_data.username) | (models.User.username == form_data.username)
    ).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/auth/me", response_model=schemas.UserRead)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user


# --- Customers Endpoints ---

@app.post("/customers", response_model=schemas.CustomerRead, status_code=201)
def create_customer(payload: schemas.CustomerCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_customer = models.Customer(**payload.model_dump())
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer


@app.get("/customers", response_model=list[schemas.CustomerRead])
def list_customers(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Customer).order_by(models.Customer.created_at.desc()).all()


# --- Vehicles Endpoints ---

@app.post("/vehicles", response_model=schemas.VehicleRead, status_code=201)
def create_vehicle(payload: schemas.VehicleCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_vehicle = models.Vehicle(**payload.model_dump())
    db.add(db_vehicle)
    db.commit()
    db.refresh(db_vehicle)
    return db_vehicle


@app.get("/vehicles", response_model=list[schemas.VehicleRead])
def list_vehicles(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Vehicle).order_by(models.Vehicle.created_at.desc()).all()


# --- Claims Endpoints ---

@app.post("/claims", response_model=schemas.ClaimRead, status_code=201)
def create_claim(payload: schemas.ClaimCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    claim = models.Claim(**payload.model_dump())
    db.add(claim)
    db.commit()
    db.refresh(claim)
    return claim


@app.get("/claims", response_model=list[schemas.ClaimRead])
def list_claims(
    skip: int = Query(default=0, ge=0, description="Number of records to skip"),
    limit: int = Query(default=50, ge=1, le=200, description="Max records to return"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return (
        db.query(models.Claim)
        .order_by(models.Claim.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@app.get("/claims/{claim_id}", response_model=schemas.ClaimRead)
def get_claim(claim_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    claim = db.get(models.Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    return claim


@app.post("/claims/{claim_id}/analyze", response_model=schemas.AnalysisRead)
def analyze_existing_claim(claim_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    claim = db.get(models.Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    result = analyze_claim(
        claim_amount=claim.claim_amount,
        previous_claims=claim.previous_claims,
        policy_age_days=claim.policy_age_days,
        accident_type=claim.accident_type,
        police_report=claim.police_report,
        photos_attached=claim.photos_attached,
    )

    analysis = models.ClaimAnalysis(
        claim_id=claim.id,
        risk_score=result.score,
        risk_level=result.level,
        recommendation=result.recommendation,
        reasons=result.reasons,
    )
    db.add(analysis)

    if result.level == "high":
        claim.status = "needs_review"

    db.commit()
    db.refresh(analysis)
    return analysis


@app.get("/claims/{claim_id}/analyses", response_model=list[schemas.AnalysisRead])
def list_claim_analyses(claim_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    claim = db.get(models.Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    return (
        db.query(models.ClaimAnalysis)
        .filter(models.ClaimAnalysis.claim_id == claim_id)
        .order_by(models.ClaimAnalysis.created_at.desc())
        .all()
    )


@app.patch("/claims/{claim_id}/status", response_model=schemas.ClaimRead)
def update_claim_status(
    claim_id: int, 
    payload: schemas.ClaimStatusUpdate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update claim status")
        
    claim = db.get(models.Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
        
    claim.status = payload.status
    db.commit()
    db.refresh(claim)
    return claim


@app.get("/reports/summary")
def get_reports_summary(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    total_claims = db.query(models.Claim).count()
    total_payout = db.query(func.sum(models.Claim.claim_amount)).filter(models.Claim.status == "approved").scalar() or 0
    
    approved = db.query(models.Claim).filter(models.Claim.status == "approved").count()
    rejected = db.query(models.Claim).filter(models.Claim.status == "rejected").count()
    pending = db.query(models.Claim).filter(models.Claim.status == "pending").count()
    needs_review = db.query(models.Claim).filter(models.Claim.status == "needs_review").count()
    
    ai_approval_rate = 0
    if total_claims > 0:
        ai_approval_rate = round((approved / total_claims) * 100)
        
    return {
        "total_claims": total_claims,
        "total_payout": total_payout,
        "avg_resolution_days": 4.2, 
        "ai_approval_rate": ai_approval_rate,
        "status_breakdown": {
            "approved": approved,
            "rejected": rejected,
            "pending": pending,
            "needs_review": needs_review
        }
    }
