from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
from ...core.database import get_db
from ...core.deps import get_current_user
from ...models.user import User
from ...models.space import ParkingSpace
from ...models.booking import Booking, BookingStatusHistory, BookingCancellation
from ...models.financial import RefundRecord, FinancialLedger
from ...schemas.booking import (
    BookingQuoteRequest, 
    BookingQuoteResponse, 
    BookingHoldRequest, 
    BookingHoldResponse,
    BookingCreateRequest,
    BookingOut,
    BookingCancelRequest
)
from ...services.booking_service import (
    calculate_quote, 
    verify_zero_overlap, 
    create_booking_hold, 
    execute_booking_creation
)

router = APIRouter(prefix="/bookings", tags=["Booking Engine"])

def format_booking_out(booking: Booking) -> dict:
    space_title = booking.space.title if booking.space else "Reserved Bay"
    space_addr = f"{booking.space.address_street}, {booking.space.address_city}" if booking.space else ""
    space_photo = booking.space.photos[0].photo_url if booking.space and booking.space.photos else "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=400"
    guest_name = booking.guest.full_name if booking.guest else "Driver"
    access_instructions = booking.space.access_instructions if booking.space else None

    return {
        "id": booking.id,
        "booking_reference": booking.booking_reference,
        "space_id": booking.space_id,
        "space_title": space_title,
        "space_address": space_addr,
        "space_photo": space_photo,
        "guest_id": booking.guest_id,
        "guest_name": guest_name,
        "start_at": booking.start_at,
        "end_at": booking.end_at,
        "billable_hours": booking.billable_hours,
        "hourly_rate": booking.hourly_rate,
        "base_amount": booking.base_amount,
        "platform_fee": booking.platform_fee,
        "total_amount": booking.total_amount,
        "currency": booking.currency,
        "status": booking.status,
        "check_in_pin": booking.check_in_pin,
        "gate_code": booking.gate_code,
        "vehicle_plate": booking.vehicle_plate,
        "vehicle_model": booking.vehicle_model,
        "access_instructions": access_instructions,
        "created_at": booking.created_at
    }

@router.post("/quote", response_model=BookingQuoteResponse)
def get_booking_quote(quote_in: BookingQuoteRequest, db: Session = Depends(get_db)):
    space = db.query(ParkingSpace).filter(ParkingSpace.id == quote_in.space_id).first()
    if not space or space.status != "ACTIVE":
        raise HTTPException(status_code=404, detail="Parking space not found or not active (BR-02)")

    is_available = verify_zero_overlap(quote_in.space_id, quote_in.start_at, quote_in.end_at, db)
    quote = calculate_quote(space, quote_in.start_at, quote_in.end_at)

    return {
        "space_id": space.id,
        "start_at": quote_in.start_at,
        "end_at": quote_in.end_at,
        "billable_hours": quote["billable_hours"],
        "hourly_rate": quote["hourly_rate"],
        "base_amount": quote["base_amount"],
        "platform_fee": quote["platform_fee"],
        "total_amount": quote["total_amount"],
        "currency": "PKR",
        "available": is_available
    }

@router.post("/holds", response_model=BookingHoldResponse, status_code=status.HTTP_201_CREATED)
def create_hold(
    hold_in: BookingHoldRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    hold = create_booking_hold(
        space_id=hold_in.space_id,
        guest_id=current_user.id,
        start_at=hold_in.start_at,
        end_at=hold_in.end_at,
        db=db
    )
    return {
        "hold_id": hold.id,
        "space_id": hold.space_id,
        "expires_at": hold.expires_at,
        "expires_in_seconds": 600
    }

@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    booking_in: BookingCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = execute_booking_creation(
        space_id=booking_in.space_id,
        guest=current_user,
        start_at=booking_in.start_at,
        end_at=booking_in.end_at,
        vehicle_plate=booking_in.vehicle_plate,
        vehicle_model=booking_in.vehicle_model,
        hold_id=booking_in.hold_id,
        db=db
    )
    return format_booking_out(booking)

@router.get("/me", response_model=List[BookingOut])
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    bookings = db.query(Booking).filter(Booking.guest_id == current_user.id).order_by(Booking.created_at.desc()).all()
    return [format_booking_out(b) for b in bookings]

@router.get("/{booking_id}", response_model=BookingOut)
def get_booking_detail(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Ownership access rule BR-08
    if current_user.role != "ADMIN" and booking.guest_id != current_user.id and (booking.space.host.user_id != current_user.id):
        raise HTTPException(status_code=403, detail="Access denied to other users' reservation records (BR-08)")

    return format_booking_out(booking)

@router.post("/{booking_id}/cancel")
def cancel_booking(
    booking_id: str,
    cancel_in: BookingCancelRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if current_user.role != "ADMIN" and booking.guest_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not own this reservation (BR-08)")

    if booking.status in ["CANCELLED", "COMPLETED"]:
        raise HTTPException(status_code=400, detail=f"Cannot cancel booking with status '{booking.status}'")

    # Cancellation Policy BR-12: >24h -> 100%, <=24h -> 50%
    now = datetime.now(timezone.utc)
    # Ensure start_at is timezone-aware
    start_dt = booking.start_at
    if start_dt.tzinfo is None:
        start_dt = start_dt.replace(tzinfo=timezone.utc)

    hours_until_start = (start_dt - now).total_seconds() / 3600
    refund_pct = 100.0 if hours_until_start > 24 else 50.0
    refund_amount = round(booking.base_amount * (refund_pct / 100.0), 2)

    booking.status = "CANCELLED"

    history = BookingStatusHistory(
        booking_id=booking.id,
        previous_status="CONFIRMED",
        new_status="CANCELLED",
        changed_by_user_id=current_user.id,
        reason=f"Cancelled by user. Policy BR-12: {refund_pct}% refund."
    )
    db.add(history)

    cancellation = BookingCancellation(
        booking_id=booking.id,
        cancelled_by_id=current_user.id,
        cancellation_reason=cancel_in.reason,
        refund_percentage=refund_pct,
        refund_amount=refund_amount
    )
    db.add(cancellation)

    # Simulated Refund Ledger Record
    refund_ref = f"REF-SIM-{booking.booking_reference}"
    ledger_refund = FinancialLedger(
        transaction_ref=refund_ref,
        booking_id=booking.id,
        account_type="REFUND_CLEARING",
        entry_type="DEBIT",
        amount=refund_amount,
        description=f"Simulated refund issued ({refund_pct}%) on cancellation"
    )
    db.add(ledger_refund)

    db.commit()
    return {
        "status": "CANCELLED",
        "booking_reference": booking.booking_reference,
        "refund_percentage": refund_pct,
        "refund_amount": refund_amount,
        "policy": "BR-12 Applied: 100% refund if >24h before start, 50% otherwise."
    }
