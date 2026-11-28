import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, Table
from sqlalchemy.orm import relationship
from ..core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

# Association table for space features
space_features = Table(
    'space_features',
    Base.metadata,
    Column('space_id', String(36), ForeignKey('parking_spaces.id', ondelete='CASCADE'), primary_key=True),
    Column('feature_id', Integer, ForeignKey('parking_features.id', ondelete='CASCADE'), primary_key=True)
)

class ParkingFeature(Base):
    __tablename__ = "parking_features"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(50), unique=True, nullable=False)
    label = Column(String(100), nullable=False)
    icon_name = Column(String(50), default="CheckCircle2")

class ParkingSpace(Base):
    __tablename__ = "parking_spaces"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    host_id = Column(String(36), ForeignKey("host_profiles.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    space_type = Column(String(50), nullable=False, default="DRIVEWAY") # DRIVEWAY, GARAGE, COVERED_BAY, COMMERCIAL_FACILITY, EV_STATION
    address_street = Column(String(255), nullable=False)
    address_city = Column(String(100), nullable=False, default="Bahawalpur")
    address_state = Column(String(100), default="Punjab")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    hourly_rate = Column(Float, nullable=False)
    daily_rate = Column(Float, nullable=True)
    clearance_height_meters = Column(Float, nullable=True)
    status = Column(String(30), nullable=False, default="ACTIVE") # DRAFT, PENDING, APPROVED, ACTIVE, REJECTED, SUSPENDED
    min_booking_hours = Column(Integer, default=1)
    access_instructions = Column(Text, nullable=True)
    average_rating = Column(Float, default=5.0)
    total_reviews = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    host = relationship("HostProfile", back_populates="spaces")
    photos = relationship("ParkingPhoto", back_populates="space", cascade="all, delete-orphan")
    features = relationship("ParkingFeature", secondary=space_features)
    bookings = relationship("Booking", back_populates="space")
    holds = relationship("BookingHold", back_populates="space", cascade="all, delete-orphan")
    availability_rules = relationship("AvailabilityRule", back_populates="space", cascade="all, delete-orphan")

class ParkingPhoto(Base):
    __tablename__ = "parking_photos"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    space_id = Column(String(36), ForeignKey("parking_spaces.id", ondelete="CASCADE"), nullable=False)
    photo_url = Column(String(500), nullable=False)
    caption = Column(String(150), nullable=True)
    display_order = Column(Integer, default=0)
    is_cover = Column(Boolean, default=False)

    space = relationship("ParkingSpace", back_populates="photos")

class AvailabilityRule(Base):
    __tablename__ = "availability_rules"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    space_id = Column(String(36), ForeignKey("parking_spaces.id", ondelete="CASCADE"), nullable=False)
    day_of_week = Column(Integer, nullable=False) # 0=Sun..6=Sat
    start_time = Column(String(8), nullable=False, default="08:00:00")
    end_time = Column(String(8), nullable=False, default="20:00:00")
    is_active = Column(Boolean, default=True)

    space = relationship("ParkingSpace", back_populates="availability_rules")

class ListingApproval(Base):
    __tablename__ = "listing_approvals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    space_id = Column(String(36), ForeignKey("parking_spaces.id", ondelete="CASCADE"), nullable=False)
    admin_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    decision = Column(String(20), nullable=False) # APPROVED, REJECTED
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
