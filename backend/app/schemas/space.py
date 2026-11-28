from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ParkingFeatureOut(BaseModel):
    id: int
    code: str
    label: str
    icon_name: str

    class Config:
        from_attributes = True

class ParkingPhotoOut(BaseModel):
    id: str
    photo_url: str
    is_cover: bool

    class Config:
        from_attributes = True

class ParkingSpaceBase(BaseModel):
    title: str
    description: str
    space_type: str = "DRIVEWAY"
    address_street: str
    address_city: str = "Lahore"
    address_state: str = "Punjab"
    latitude: Optional[float] = 31.5204
    longitude: Optional[float] = 74.3587
    hourly_rate: float
    daily_rate: Optional[float] = None
    clearance_height_meters: Optional[float] = None
    min_booking_hours: int = 1
    access_instructions: Optional[str] = None

class ParkingSpaceCreate(ParkingSpaceBase):
    feature_codes: Optional[List[str]] = []
    photo_urls: Optional[List[str]] = []

class ParkingSpaceUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    hourly_rate: Optional[float] = None
    daily_rate: Optional[float] = None
    status: Optional[str] = None
    access_instructions: Optional[str] = None

class HostSummaryOut(BaseModel):
    id: str
    name: str
    avatar_url: Optional[str] = None
    rating: float = 5.0

class ParkingSpaceOut(ParkingSpaceBase):
    id: str
    host_id: str
    host_name: Optional[str] = None
    host_avatar: Optional[str] = None
    host_rating: float = 5.0
    status: str
    average_rating: float
    total_reviews: int
    photos: List[str] = []
    features: List[str] = []
    created_at: datetime

    class Config:
        from_attributes = True
