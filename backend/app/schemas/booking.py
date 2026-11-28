from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class BookingQuoteRequest(BaseModel):
    space_id: str
    start_at: datetime
    end_at: datetime

class BookingQuoteResponse(BaseModel):
    space_id: str
    start_at: datetime
    end_at: datetime
    billable_hours: float
    hourly_rate: float
    base_amount: float
    platform_fee: float
    total_amount: float
    currency: str = "PKR"
    available: bool = True

class BookingHoldRequest(BaseModel):
    space_id: str
    start_at: datetime
    end_at: datetime

class BookingHoldResponse(BaseModel):
    hold_id: str
    space_id: str
    expires_at: datetime
    expires_in_seconds: int = 600 # 10 minutes

class BookingCreateRequest(BaseModel):
    space_id: str
    hold_id: Optional[str] = None
    start_at: datetime
    end_at: datetime
    vehicle_plate: str
    vehicle_model: str

class BookingOut(BaseModel):
    id: str
    booking_reference: str
    space_id: str
    space_title: Optional[str] = None
    space_address: Optional[str] = None
    space_photo: Optional[str] = None
    guest_id: str
    guest_name: Optional[str] = None
    start_at: datetime
    end_at: datetime
    billable_hours: float
    hourly_rate: float
    base_amount: float
    platform_fee: float
    total_amount: float
    currency: str
    status: str
    check_in_pin: str
    gate_code: Optional[str] = None
    vehicle_plate: str
    vehicle_model: str
    access_instructions: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class BookingCancelRequest(BaseModel):
    reason: Optional[str] = "Plans changed"
