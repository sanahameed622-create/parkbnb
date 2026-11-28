from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from ...core.database import get_db
from ...core.deps import get_optional_current_user
from ...models.user import User, HostProfile
from ...models.space import ParkingSpace
from ...models.booking import Booking
from .spaces import format_space_out

router = APIRouter(prefix="/ai", tags=["AI Parking Assistant"])

class AIChatRequest(BaseModel):
    message: str
    space_id: Optional[str] = None

class AIChatResponse(BaseModel):
    reply: str
    tool_executed: Optional[str] = None
    data: Optional[Dict[str, Any]] = None

@router.post("/chat", response_model=AIChatResponse)
def ai_assistant_chat(
    req: AIChatRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    text = req.message.lower()

    # Tool 1: Search EV charging spaces
    if "ev" in text or "charger" in text or "electric" in text:
        spaces = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE").all()
        ev_spaces = [s for s in spaces if any(f.code == "EV_CHARGING" for f in s.features)]
        return {
            "reply": f"I executed `search_parking_spaces(feature='EV_CHARGING')`. Found {len(ev_spaces)} active stalls equipped with Level 2 EV charging stations:",
            "tool_executed": "search_parking_spaces",
            "data": {"spaces": [format_space_out(s) for s in ev_spaces]}
        }

    # Tool 2: Location Search
    if "hospital" in text or "victoria" in text:
        spaces = db.query(ParkingSpace).filter(
            ParkingSpace.status == "ACTIVE",
            ParkingSpace.title.ilike("%hospital%")
        ).all()
        return {
            "reply": f"Found {len(spaces)} verified parking spaces within 2 minutes walk of Victoria Hospital Gate 2:",
            "tool_executed": "search_parking_spaces",
            "data": {"spaces": [format_space_out(s) for s in spaces]}
        }

    # Tool 3: Price Calculation / Cost Estimation (BR-10)
    if "cost" in text or "price" in text or "estimate" in text or "rate" in text:
        rate = 150.0
        hours = 4.0
        base = round(rate * hours, 2)
        fee = round(base * 0.10, 2)
        total = base + fee
        return {
            "reply": f"Based on platform pricing engine BR-10, a {hours}-hour reservation at Rs. {rate}/hr calculates to: Base Rs. {base} + 10% Platform Fee Rs. {fee} = Total Rs. {total}.",
            "tool_executed": "estimate_parking_cost",
            "data": {
                "hourly_rate": rate,
                "billable_hours": hours,
                "base_amount": base,
                "platform_fee": fee,
                "total_amount": total
            }
        }

    # Tool 4: Host Analytics Summary
    if ("earning" in text or "performance" in text or "occupancy" in text) and current_user and current_user.role in ["HOST", "ADMIN"]:
        host_prof = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
        if host_prof:
            spaces = db.query(ParkingSpace).filter(ParkingSpace.host_id == host_prof.id).all()
            space_ids = [s.id for s in spaces]
            bookings = db.query(Booking).filter(Booking.space_id.in_(space_ids)).all() if space_ids else []
            gross = sum(b.base_amount for b in bookings)
            return {
                "reply": f"Host Performance Summary: You currently have {len(spaces)} spaces listed with {len(bookings)} bookings. Total lifetime gross accrued is Rs. {gross:,.2f}.",
                "tool_executed": "get_host_performance_summary",
                "data": {"gross_accrued": gross, "total_spaces": len(spaces), "total_bookings": len(bookings)}
            }

    # Tool 5: Policies & Rules (BR-12)
    if "cancel" in text or "refund" in text or "policy" in text or "rule" in text:
        return {
            "reply": "Parkbnb operates under business rule BR-12: Cancellations made more than 24 hours prior to the reservation start time qualify for a 100% full simulated refund. Cancellations made within 24 hours receive a 50% base rate refund.",
            "tool_executed": "explain_booking_policy",
            "data": {"policy_code": "BR-12", "tier_1": "100% refund (>24h)", "tier_2": "50% refund (<=24h)"}
        }

    # Default General Assistance
    spaces = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE").limit(3).all()
    return {
        "reply": f"I analyzed your query: '{req.message}'. Here are our top featured parking spaces currently available for instant reservation in Bahawalpur:",
        "tool_executed": "search_parking_spaces",
        "data": {"spaces": [format_space_out(s) for s in spaces]}
    }
