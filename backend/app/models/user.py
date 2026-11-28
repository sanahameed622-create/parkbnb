import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(150), nullable=False)
    phone_number = Column(String(30), nullable=True)
    role = Column(String(20), nullable=False, default="GUEST") # GUEST, HOST, ADMIN
    status = Column(String(30), nullable=False, default="ACTIVE") # PENDING_VERIFICATION, ACTIVE, SUSPENDED
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    host_profile = relationship("HostProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    guest_profile = relationship("GuestProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

class HostProfile(Base):
    __tablename__ = "host_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    bio = Column(Text, nullable=True)
    identity_verified = Column(Boolean, default=False)
    payout_account_title = Column(String(150), nullable=True)
    payout_account_number = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="host_profile")
    spaces = relationship("ParkingSpace", back_populates="host")

class GuestProfile(Base):
    __tablename__ = "guest_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    default_vehicle_plate = Column(String(50), nullable=True)
    default_vehicle_model = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="guest_profile")
