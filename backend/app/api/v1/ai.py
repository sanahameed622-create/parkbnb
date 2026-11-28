from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_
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
    text = req.message.lower().strip()

    # 1. City / Landmark Natural Language Match (Lahore, Karachi, Islamabad, etc.)
    city_keywords = {
        "lahore": "Lahore",
        "gulberg": "Lahore",
        "mm alam": "Lahore",
        "dha": "Lahore",
        "karachi": "Karachi",
        "clifton": "Karachi",
        "shahrah": "Karachi",
        "pechs": "Karachi",
        "islamabad": "Islamabad",
        "blue area": "Islamabad",
        "centaurus": "Islamabad",
        "f-7": "Islamabad",
        "rawalpindi": "Rawalpindi",
        "saddar": "Rawalpindi",
        "cantt": "Rawalpindi",
        "multan": "Multan",
        "faisalabad": "Faisalabad",
        "dubai": "Dubai",
        "london": "London",
    }

    target_city = None
    for kw, city_name in city_keywords.items():
        if kw in text:
            target_city = city_name
            break

    if target_city:
        spaces = db.query(ParkingSpace).filter(
            ParkingSpace.status == "ACTIVE",
            or_(
                ParkingSpace.address_city.ilike(f"%{target_city}%"),
                ParkingSpace.title.ilike(f"%{target_city}%"),
                ParkingSpace.address_street.ilike(f"%{target_city}%")
            )
        ).all()
        if spaces:
            return {
                "reply": f"Ji bilkul! {target_city} mein verified parking spaces available hain. Rate aur features check karein:",
                "tool_executed": "search_city_parking",
                "data": {"spaces": [format_space_out(s) for s in spaces]}
            }

    # 2. EV charging query
    if "ev" in text or "charger" in text or "electric" in text:
        spaces = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE").all()
        ev_spaces = [s for s in spaces if any(f.code == "EV_CHARGING" for f in s.features)]
        return {
            "reply": f"Found {len(ev_spaces)} active stalls equipped with Level 2 EV charging stations across our verified network:",
            "tool_executed": "search_parking_spaces",
            "data": {"spaces": [format_space_out(s) for s in ev_spaces]}
        }

    # 3. Budget / Sasti / Lowest Rate query
    if "sasti" in text or "cheap" in text or "budget" in text or "lowest" in text or "kam rate" in text or "free" in text:
        spaces = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE").order_by(ParkingSpace.hourly_rate.asc()).limit(3).all()
        return {
            "reply": "Parkbnb par sab se sasti aur budget-friendly verified parking rates sirf Rs. 140 se Rs. 180 fi ghanta (per hour) se shuru hoti hain:",
            "tool_executed": "find_budget_spaces",
            "data": {"spaces": [format_space_out(s) for s in spaces]}
        }

    # 4. Hospital search
    if "hospital" in text or "victoria" in text:
        spaces = db.query(ParkingSpace).filter(
            ParkingSpace.status == "ACTIVE",
            ParkingSpace.title.ilike("%hospital%")
        ).all()
        return {
            "reply": f"Found {len(spaces)} verified parking spaces near the hospital area:",
            "tool_executed": "search_parking_spaces",
            "data": {"spaces": [format_space_out(s) for s in spaces]}
        }

    # 5. Price Calculation / Cost Estimation (BR-10)
    if "cost" in text or "price" in text or "estimate" in text or "rate" in text:
        rate = 180.0
        hours = 4.0
        base = round(rate * hours, 2)
        fee = round(base * 0.10, 2)
        total = base + fee
        return {
            "reply": f"Pricing Engine (BR-10): A {hours}-hour reservation at Rs. {rate}/hr calculates to: Base Rs. {base} + 10% Platform Fee Rs. {fee} = Total Rs. {total}.",
            "tool_executed": "estimate_parking_cost",
            "data": {
                "hourly_rate": rate,
                "billable_hours": hours,
                "base_amount": base,
                "platform_fee": fee,
                "total_amount": total
            }
        }

    # 6. Policies & Rules (BR-12)
    if "cancel" in text or "refund" in text or "policy" in text or "rule" in text or "kaise" in text:
        return {
            "reply": "Booking Procedure & Cancellation (BR-12):\n1. Space select karein aur time slot confirm karein.\n2. Instant 4-digit PIN code hasil karein.\n3. Cancellation: 24 ghante pehle cancel karne par 100% full refund milta hai.",
            "tool_executed": "explain_booking_policy",
            "data": {"policy_code": "BR-12"}
        }

    # 7. General search fallback across active spaces
    spaces = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE").limit(3).all()
    return {
        "reply": f"Aapki query '{req.message}' ke mutabiq available verified parking spaces ye hain:",
        "tool_executed": "search_parking_spaces",
        "data": {"spaces": [format_space_out(s) for s in spaces]}
    }
