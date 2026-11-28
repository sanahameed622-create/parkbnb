import math
import random
from datetime import datetime, timezone, timedelta
from typing import Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from fastapi import HTTPException, status
from ..models.space import ParkingSpace
from ..models.booking import Booking, BookingHold, BookingStatusHistory, BookingCancellation
from ..models.financial import PaymentRecord, FinancialLedger
from ..models.user import User

def calculate_quote(space: ParkingSpace, start_at: datetime, end_at: datetime) -> dict:
    if end_at <= start_at:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Reservation end time must be later than start time (BR-04)"
        )
    
    total_seconds = (end_at - start_at).total_seconds()
    hours = max(1.0, math.ceil(total_seconds / 3600 * 10) / 10) # 0.1 hr precision, min 1 hr
    
    base_amount = round(hours * space.hourly_rate, 2)
    platform_fee = round(base_amount * 0.10, 2) # BR-10: 10%
    total_amount = round(base_amount + platform_fee, 2)

    return {
        "billable_hours": hours,
        "hourly_rate": space.hourly_rate,
        "base_amount": base_amount,
        "platform_fee": platform_fee,
        "total_amount": total_amount,
    }

def verify_zero_overlap(
    space_id: str, 
    start_at: datetime, 
    end_at: datetime, 
    db: Session,
    exclude_hold_id: Optional[str] = None
) -> bool:
    """
    Mathematical Overlap Theorem:
    ExistingStart < NewEnd AND ExistingEnd > NewStart
    """
    # 1. Check existing confirmed or active bookings (BR-03)
    overlapping_booking = db.query(Booking).filter(
        Booking.space_id == space_id,
        Booking.status.in_(["CONFIRMED", "ACTIVE"]),
        Booking.start_at < end_at,
        Booking.end_at > start_at
    ).first()

    if overlapping_booking:
        return False

    # 2. Check active unexpired holds (TTL = 10m)
    now = datetime.now(timezone.utc)
    holds_query = db.query(BookingHold).filter(
        BookingHold.space_id == space_id,
        BookingHold.is_consumed == False,
        BookingHold.expires_at > now,
        BookingHold.start_at < end_at,
        BookingHold.end_at > start_at
    )
    if exclude_hold_id:
        holds_query = holds_query.filter(BookingHold.id != exclude_hold_id)

    overlapping_hold = holds_query.first()
    return overlapping_hold is None

def create_booking_hold(
    space_id: str, 
    guest_id: str, 
    start_at: datetime, 
    end_at: datetime, 
    db: Session
) -> BookingHold:
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space or space.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Listing is not active or available for reservation (BR-02)"
        )
    
    # Verify no conflict
    if not verify_zero_overlap(space_id, start_at, end_at, db):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The requested parking interval is already reserved or held by another driver (BR-03)"
        )

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    hold = BookingHold(
        space_id=space_id,
        guest_id=guest_id,
        start_at=start_at,
        end_at=end_at,
        expires_at=expires_at,
        is_consumed=False
    )
    db.add(hold)
    db.commit()
    db.refresh(hold)
    return hold

def execute_booking_creation(
    space_id: str,
    guest: User,
    start_at: datetime,
    end_at: datetime,
    vehicle_plate: str,
    vehicle_model: str,
    hold_id: Optional[str],
    db: Session
) -> Booking:
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space or space.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="Listing is not active (BR-02)")

    # Host self-booking check BR-17
    if space.host and space.host.user_id == guest.id:
        raise HTTPException(status_code=400, detail="Hosts cannot book their own parking spaces (BR-17)")

    # Concurrency overlap check
    if not verify_zero_overlap(space_id, start_at, end_at, db, exclude_hold_id=hold_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Concurrent booking conflict detected: Slot is no longer available (BR-03)"
        )

    # Price Calculation
    quote = calculate_quote(space, start_at, end_at)
    
    ref = f"PKB-{random.randint(10000, 99999)}"
    pin = f"{random.randint(1000, 9999)}"

    # Atomic Booking Transaction
    booking = Booking(
        booking_reference=ref,
        space_id=space.id,
        guest_id=guest.id,
        start_at=start_at,
        end_at=end_at,
        billable_hours=quote["billable_hours"],
        hourly_rate=quote["hourly_rate"],
        base_amount=quote["base_amount"],
        platform_fee=quote["platform_fee"],
        total_amount=quote["total_amount"],
        status="CONFIRMED",
        check_in_pin=pin,
        gate_code=space.access_instructions or pin,
        vehicle_plate=vehicle_plate.upper(),
        vehicle_model=vehicle_model
    )
    db.add(booking)
    db.flush()

    # Log Status History
    history = BookingStatusHistory(
        booking_id=booking.id,
        previous_status=None,
        new_status="CONFIRMED",
        changed_by_user_id=guest.id,
        reason="Instant simulated checkout confirmed"
    )
    db.add(history)

    # Simulated Payment Record
    tx_ref = f"TX-SIM-{random.randint(100000, 999999)}"
    payment = PaymentRecord(
        booking_id=booking.id,
        guest_id=guest.id,
        transaction_ref=tx_ref,
        amount=quote["total_amount"],
        status="SUCCESS"
    )
    db.add(payment)

    # Double-entry ledger entries (BR-16)
    ledger_guest = FinancialLedger(
        transaction_ref=tx_ref,
        booking_id=booking.id,
        account_type="GUEST_ESCROW",
        entry_type="CREDIT",
        amount=quote["total_amount"],
        description=f"Simulated payment received from guest {guest.full_name}"
    )
    ledger_fee = FinancialLedger(
        transaction_ref=f"{tx_ref}-FEE",
        booking_id=booking.id,
        account_type="PLATFORM_REVENUE",
        entry_type="CREDIT",
        amount=quote["platform_fee"],
        description=f"10% platform commission on {ref}"
    )
    ledger_host = FinancialLedger(
        transaction_ref=f"{tx_ref}-HOST",
        booking_id=booking.id,
        account_type="HOST_PAYABLE",
        entry_type="CREDIT",
        amount=quote["base_amount"],
        description=f"Host net earning escrowed for space {space.title}"
    )
    db.add_all([ledger_guest, ledger_fee, ledger_host])

    # Invalidate Hold if used
    if hold_id:
        hold = db.query(BookingHold).filter(BookingHold.id == hold_id).first()
        if hold:
            hold.is_consumed = True

    db.commit()
    db.refresh(booking)
    return booking
