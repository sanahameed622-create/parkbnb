import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class BookingHold(Base):
    __tablename__ = "booking_holds"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    space_id = Column(String(36), ForeignKey("parking_spaces.id", ondelete="CASCADE"), nullable=False)
    guest_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    start_at = Column(DateTime, nullable=False)
    end_at = Column(DateTime, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    is_consumed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    space = relationship("ParkingSpace", back_populates="holds")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    booking_reference = Column(String(20), unique=True, index=True, nullable=False)
    space_id = Column(String(36), ForeignKey("parking_spaces.id"), nullable=False)
    guest_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    start_at = Column(DateTime, nullable=False)
    end_at = Column(DateTime, nullable=False)
    billable_hours = Column(Float, nullable=False)
    hourly_rate = Column(Float, nullable=False)
    base_amount = Column(Float, nullable=False)
    platform_fee = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    currency = Column(String(10), default="PKR")
    status = Column(String(30), nullable=False, default="CONFIRMED") # PENDING_PAYMENT, CONFIRMED, ACTIVE, COMPLETED, CANCELLED, DISPUTED
    check_in_pin = Column(String(10), nullable=False)
    gate_code = Column(String(50), nullable=True)
    vehicle_plate = Column(String(50), nullable=False)
    vehicle_model = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    space = relationship("ParkingSpace", back_populates="bookings")
    guest = relationship("User", foreign_keys=[guest_id])
    status_history = relationship("BookingStatusHistory", back_populates="booking", cascade="all, delete-orphan")
    payment = relationship("PaymentRecord", back_populates="booking", uselist=False, cascade="all, delete-orphan")

class BookingStatusHistory(Base):
    __tablename__ = "booking_status_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    booking_id = Column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), nullable=False)
    previous_status = Column(String(30), nullable=True)
    new_status = Column(String(30), nullable=False)
    changed_by_user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    reason = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    booking = relationship("Booking", back_populates="status_history")

class BookingCancellation(Base):
    __tablename__ = "booking_cancellations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    booking_id = Column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), unique=True, nullable=False)
    cancelled_by_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    cancellation_reason = Column(Text, nullable=True)
    refund_percentage = Column(Float, nullable=False) # e.g. 100.0 or 50.0 based on BR-12
    refund_amount = Column(Float, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
