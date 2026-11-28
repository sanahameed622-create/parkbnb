from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class PaymentSimulateRequest(BaseModel):
    booking_id: str
    card_number: Optional[str] = "4242 •••• •••• 4242"
    simulate_failure: Optional[bool] = False

class PaymentSimulateResponse(BaseModel):
    transaction_ref: str
    booking_id: str
    amount: float
    status: str
    currency: str = "PKR"
    message: str

class HostPayoutRequest(BaseModel):
    amount: float = Field(..., ge=500.0, description="Minimum payout is Rs. 500 (BR-25)")

class HostPayoutOut(BaseModel):
    id: str
    payout_ref: str
    amount: float
    currency: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class LedgerEntryOut(BaseModel):
    id: int
    transaction_ref: str
    booking_id: Optional[str] = None
    account_type: str
    entry_type: str
    amount: float
    currency: str
    description: str
    created_at: datetime

    class Config:
        from_attributes = True
