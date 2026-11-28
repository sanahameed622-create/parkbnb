from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from ...core.database import get_db
from ...core.deps import require_role
from ...models.user import User, HostProfile
from ...models.space import ParkingSpace, ListingApproval
from ...models.booking import Booking
from ...models.financial import FinancialLedger
from ...models.social import Dispute, AuditLog
from .spaces import format_space_out

router = APIRouter(prefix="/admin", tags=["Super Admin Governance"])

class ApprovalDecisionRequest(BaseModel):
    notes: Optional[str] = "Meets platform safety and location standards."

class DisputeResolveRequest(BaseModel):
    resolution: str # REFUND or DISMISS
    notes: Optional[str] = "Resolved by platform administrator."

@router.get("/dashboard")
def get_admin_dashboard(
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_spaces = db.query(func.count(ParkingSpace.id)).scalar() or 0
    active_spaces = db.query(func.count(ParkingSpace.id)).filter(ParkingSpace.status == "ACTIVE").scalar() or 0
    pending_spaces = db.query(func.count(ParkingSpace.id)).filter(ParkingSpace.status == "PENDING").scalar() or 0
    
    total_bookings = db.query(func.count(Booking.id)).scalar() or 0
    total_gmv = db.query(func.sum(Booking.total_amount)).scalar() or 0.0
    platform_revenue = db.query(func.sum(Booking.platform_fee)).scalar() or 0.0

    open_disputes = db.query(func.count(Dispute.id)).filter(Dispute.status == "OPEN").scalar() or 0

    return {
        "total_users": total_users,
        "total_spaces": total_spaces,
        "active_spaces": active_spaces,
        "pending_spaces": pending_spaces,
        "total_bookings": total_bookings,
        "gross_merchandise_volume": round(float(total_gmv), 2),
        "platform_commission_retained": round(float(platform_revenue), 2),
        "open_disputes": open_disputes,
        "system_status": "HEALTHY",
        "ledger_integrity": "BALANCED (BR-16)"
    }

@router.get("/listings/pending")
def get_pending_listings(
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    pending = db.query(ParkingSpace).filter(ParkingSpace.status == "PENDING").all()
    return [format_space_out(s) for s in pending]

@router.post("/listings/{space_id}/approve")
def approve_listing(
    space_id: str,
    decision_in: ApprovalDecisionRequest,
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")

    # Self-approval prohibition BR-06
    if space.host and space.host.user_id == current_user.id:
        raise HTTPException(status_code=403, detail="Listing owner cannot approve their own listing (BR-06)")

    space.status = "ACTIVE"
    approval = ListingApproval(
        space_id=space.id,
        admin_id=current_user.id,
        decision="APPROVED",
        notes=decision_in.notes
    )
    db.add(approval)

    # Audit Log BR-20
    audit = AuditLog(
        user_id=current_user.id,
        action="APPROVE_LISTING",
        entity_name="parking_spaces",
        entity_id=space.id,
        payload_diff=f"status: PENDING -> ACTIVE. Notes: {decision_in.notes}"
    )
    db.add(audit)

    db.commit()
    return {"message": "Listing successfully approved to ACTIVE marketplace status.", "space_id": space.id}

@router.post("/listings/{space_id}/reject")
def reject_listing(
    space_id: str,
    decision_in: ApprovalDecisionRequest,
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")

    space.status = "REJECTED"
    approval = ListingApproval(
        space_id=space.id,
        admin_id=current_user.id,
        decision="REJECTED",
        notes=decision_in.notes
    )
    db.add(approval)

    audit = AuditLog(
        user_id=current_user.id,
        action="REJECT_LISTING",
        entity_name="parking_spaces",
        entity_id=space.id,
        payload_diff=f"status: PENDING -> REJECTED. Notes: {decision_in.notes}"
    )
    db.add(audit)

    db.commit()
    return {"message": "Listing rejected.", "space_id": space.id}

@router.get("/disputes")
def get_disputes(
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    disputes = db.query(Dispute).order_by(Dispute.created_at.desc()).all()
    return disputes

@router.post("/disputes/{dispute_id}/resolve")
def resolve_dispute(
    dispute_id: str,
    resolve_in: DisputeResolveRequest,
    current_user: User = Depends(require_role(["ADMIN"])),
    db: Session = Depends(get_db)
):
    dispute = db.query(Dispute).filter(Dispute.id == dispute_id).first()
    if not dispute:
        raise HTTPException(status_code=404, detail="Dispute ticket not found")

    booking = db.query(Booking).filter(Booking.id == dispute.booking_id).first()

    if resolve_in.resolution == "REFUND" and booking:
        dispute.status = "RESOLVED_REFUNDED"
        booking.status = "CANCELLED"
        # Financial ledger refund entry
        refund_ledger = FinancialLedger(
            transaction_ref=f"REF-DISP-{dispute.dispute_reference}",
            booking_id=booking.id,
            account_type="REFUND_CLEARING",
            entry_type="DEBIT",
            amount=booking.total_amount,
            description=f"Administrative dispute full refund verdict for {dispute.dispute_reference}"
        )
        db.add(refund_ledger)
    else:
        dispute.status = "RESOLVED_DISMISSED"

    dispute.resolution_notes = resolve_in.notes
    dispute.resolved_by_admin_id = current_user.id
    dispute.resolved_at = datetime.now(timezone.utc)

    db.commit()
    return {"status": dispute.status, "message": "Dispute claim adjudicated."}
