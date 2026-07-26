from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

AccidentType = Literal["collision", "theft", "fire", "total_loss", "glass", "other"]

# --- Token & Auth Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=100)
    password: str = Field(min_length=6, max_length=128)

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

# --- Customer Schemas ---
class CustomerCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=100)
    phone: str = Field(min_length=5, max_length=20)

class CustomerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    phone: str
    created_at: datetime

# --- Vehicle Schemas ---
class VehicleCreate(BaseModel):
    owner_id: int
    brand: str = Field(min_length=1, max_length=80)
    model: str = Field(min_length=1, max_length=80)
    year: int = Field(ge=1980, le=2100)
    vin: str = Field(min_length=5, max_length=100)

class VehicleRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    owner_id: int
    brand: str
    model: str
    year: int
    vin: str
    created_at: datetime

# --- Claim Schemas ---
class ClaimCreate(BaseModel):
    customer_id: int
    vehicle_id: int
    policy_number: str = Field(min_length=2, max_length=60)
    
    claim_amount: float = Field(gt=0)
    previous_claims: int = Field(default=0, ge=0)
    policy_age_days: int = Field(ge=0)

    accident_type: AccidentType
    police_report: bool = False
    photos_attached: bool = False
    accident_at: datetime | None = None
    description: str | None = Field(default=None, max_length=3000)

class ClaimRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    customer_id: int
    vehicle_id: int
    policy_number: str
    
    claim_amount: float
    previous_claims: int
    policy_age_days: int
    
    accident_type: str
    police_report: bool
    photos_attached: bool
    accident_at: datetime | None
    description: str | None
    
    status: str
    created_at: datetime
    
    # We optionally include customer/vehicle in the response
    customer: Optional[CustomerRead] = None
    vehicle: Optional[VehicleRead] = None

class ClaimStatusUpdate(BaseModel):
    status: Literal["pending", "needs_review", "approved", "rejected"]

# --- Analysis Schemas ---
class AnalysisRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    claim_id: int
    risk_score: int
    risk_level: str
    recommendation: str
    reasons: list[str]
    created_at: datetime

