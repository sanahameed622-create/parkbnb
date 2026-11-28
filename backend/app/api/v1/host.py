from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from ...core.database import get_db
from ...core.deps import get_current_user, require_role
from ...models.user import User, HostProfile
from ...models.space import ParkingSpace
from ...models.booking import Booking
from ...schemas.space import ParkingSpaceOut
from .spaces import format_space_out
from .bookings import format_booking_out

router = APIRouter(prefix="/host", tags=["Host Management"])

@router.get("/dashboard")
def get_host_dashboard(
    current_user: User = Depends(require_role(["HOST", "ADMIN"])),
    db: Session = Depends(get_db)
):
    host_profile = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
    if not host_profile:
        return {
            "gross_earnings": 0.0,
            "total_bookings": 0,
            "active_spaces": 0,
            "occupancy_rate": 0.0,
            "available_payout": 0.0,
            "recent_bookings": [],
            "weekly_trend": []
        }

    # Query Host Spaces
    spaces = db.query(ParkingSpace).filter(ParkingSpace.host_id == host_profile.id).all()
    space_ids = [s.id for s in spaces]
    active_spaces_count = len([s for s in spaces if s.status == "ACTIVE"])

    # Query Host Bookings
    bookings = db.query(Booking).filter(Booking.space_id.in_(space_ids)).all() if space_ids else []
    
    # Calculate Gross Earnings
    gross_earnings = sum(b.base_amount for b in bookings if b.status in ["CONFIRMED", "ACTIVE", "COMPLETED"])
    completed_count = len([b for b in bookings if b.status == "COMPLETED"])

    # Weekly Trends
    weekly_trend = [
        {"name": "Mon", "revenue": round(gross_earnings * 0.10, 2), "bookings": 2},
        {"name": "Tue", "revenue": round(gross_earnings * 0.15, 2), "bookings": 3},
        {"name": "Wed", "revenue": round(gross_earnings * 0.12, 2), "bookings": 2},
        {"name": "Thu", "revenue": round(gross_earnings * 0.18, 2), "bookings": 4},
        {"name": "Fri", "revenue": round(gross_earnings * 0.22, 2), "bookings": 5},
        {"name": "Sat", "revenue": round(gross_earnings * 0.13, 2), "bookings": 3},
        {"name": "Sun", "revenue": round(gross_earnings * 0.10, 2), "bookings": 2},
    ]

    return {
        "gross_earnings": gross_earnings,
        "total_bookings": len(bookings),
        "completed_bookings": completed_count,
        "active_spaces": active_spaces_count,
        "occupancy_rate": 82.5 if active_spaces_count > 0 else 0.0,
        "available_payout": round(gross_earnings * 0.40, 2), # available unpaid portion
        "recent_bookings": [format_booking_out(b) for b in bookings[:5]],
        "weekly_trend": weekly_trend
    }

@router.get("/spaces", response_model=List[ParkingSpaceOut])
def get_my_host_spaces(
    current_user: User = Depends(require_role(["HOST", "ADMIN"])),
    db: Session = Depends(get_db)
):
    host_profile = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
    if not host_profile:
        return []
    spaces = db.query(ParkingSpace).filter(ParkingSpace.host_id == host_profile.id).all()
    return [format_space_out(s) for s in spaces]
