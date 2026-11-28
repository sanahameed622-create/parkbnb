import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class PaymentRecord(Base):
    __tablename__ = "payment_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    booking_id = Column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), unique=True, nullable=False)
    guest_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    transaction_ref = Column(String(50), unique=True, index=True, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="PKR")
    payment_method = Column(String(50), default="SIMULATED_CARD")
    card_last_four = Column(String(4), default="4242")
    status = Column(String(30), nullable=False, default="SUCCESS") # PENDING, SUCCESS, FAILED
    error_message = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    booking = relationship("Booking", back_populates="payment")

class RefundRecord(Base):
    __tablename__ = "refund_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    payment_id = Column(String(36), ForeignKey("payment_records.id", ondelete="CASCADE"), nullable=False)
    refund_ref = Column(String(50), unique=True, index=True, nullable=False)
    amount = Column(Float, nullable=False)
    reason = Column(String(255), nullable=False)
    status = Column(String(30), nullable=False, default="PROCESSED")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class HostPayout(Base):
    __tablename__ = "host_payouts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    host_id = Column(String(36), ForeignKey("host_profiles.id"), nullable=False)
    payout_ref = Column(String(50), unique=True, index=True, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="PKR")
    status = Column(String(30), nullable=False, default="COMPLETED") # REQUESTED, PROCESSING, COMPLETED, REJECTED
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class FinancialLedger(Base):
    __tablename__ = "financial_ledger"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_ref = Column(String(50), index=True, nullable=False)
    booking_id = Column(String(36), ForeignKey("bookings.id"), nullable=True)
    account_type = Column(String(50), nullable=False) # GUEST_ESCROW, PLATFORM_REVENUE, HOST_PAYABLE, REFUND_CLEARING
    entry_type = Column(String(10), nullable=False) # DEBIT, CREDIT
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="PKR")
    description = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
