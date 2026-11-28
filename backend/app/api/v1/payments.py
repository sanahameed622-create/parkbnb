from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import random
from ...core.database import get_db
from ...core.deps import get_current_user, require_role
from ...models.user import User, HostProfile
from ...models.booking import Booking
from ...models.financial import PaymentRecord, HostPayout, FinancialLedger
from ...schemas.financial import (
    PaymentSimulateRequest, 
    PaymentSimulateResponse, 
    HostPayoutRequest, 
    HostPayoutOut, 
    LedgerEntryOut
)

router = APIRouter(prefix="/payments", tags=["Financial Simulation & Ledger"])

@router.post("/simulate", response_model=PaymentSimulateResponse)
def simulate_payment(
    pay_in: PaymentSimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == pay_in.booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.guest_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="You do not own this booking (BR-08)")

    if pay_in.simulate_failure:
        tx_ref = f"TX-FAIL-{random.randint(100000, 999999)}"
        record = PaymentRecord(
            booking_id=booking.id,
            guest_id=current_user.id,
            transaction_ref=tx_ref,
            amount=booking.total_amount,
            status="FAILED",
            error_message="Simulated card decline"
        )
        db.add(record)
        db.commit()
        return {
            "transaction_ref": tx_ref,
            "booking_id": booking.id,
            "amount": booking.total_amount,
            "status": "FAILED",
            "currency": "PKR",
            "message": "Simulated card transaction declined."
        }

    # Success case
    existing = db.query(PaymentRecord).filter(PaymentRecord.booking_id == booking.id, PaymentRecord.status == "SUCCESS").first()
    if existing:
        return {
            "transaction_ref": existing.transaction_ref,
            "booking_id": booking.id,
            "amount": existing.amount,
            "status": "SUCCESS",
            "currency": "PKR",
            "message": "Payment already processed previously."
        }

    tx_ref = f"TX-SIM-{random.randint(100000, 999999)}"
    record = PaymentRecord(
        booking_id=booking.id,
        guest_id=current_user.id,
        transaction_ref=tx_ref,
        amount=booking.total_amount,
        status="SUCCESS"
    )
    db.add(record)
    booking.status = "CONFIRMED"
    db.commit()

    return {
        "transaction_ref": tx_ref,
        "booking_id": booking.id,
        "amount": booking.total_amount,
        "status": "SUCCESS",
        "currency": "PKR",
        "message": "Simulated payment successful. Booking confirmed."
    }

@router.get("/me")
def get_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    records = db.query(PaymentRecord).filter(PaymentRecord.guest_id == current_user.id).all()
    return records

@router.get("/ledger", response_model=List[LedgerEntryOut])
def get_financial_ledger(
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    entries = db.query(FinancialLedger).order_by(FinancialLedger.created_at.desc()).limit(100).all()
    return entries

@router.post("/payouts", response_model=HostPayoutOut, status_code=status.HTTP_201_CREATED)
def request_host_payout(
    payout_in: HostPayoutRequest,
    current_user: User = Depends(require_role(["HOST", "ADMIN"])),
    db: Session = Depends(get_db)
):
    host_profile = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
    if not host_profile:
        raise HTTPException(status_code=400, detail="User does not have an active host profile")

    # Threshold Check BR-25: amount >= Rs. 500
    if payout_in.amount < 500.0:
        raise HTTPException(status_code=400, detail="Minimum simulated payout threshold is Rs. 500 (BR-25)")

    ref = f"PAYOUT-{random.randint(10000, 99999)}"
    payout = HostPayout(
        host_id=host_profile.id,
        payout_ref=ref,
        amount=payout_in.amount,
        status="COMPLETED"
    )
    db.add(payout)

    # Debit host payable in ledger
    ledger_entry = FinancialLedger(
        transaction_ref=ref,
        account_type="HOST_PAYABLE",
        entry_type="DEBIT",
        amount=payout_in.amount,
        description=f"Simulated host payout transfer to {current_user.full_name}"
    )
    db.add(ledger_entry)

    db.commit()
    db.refresh(payout)
    return payout
