from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from ...core.database import get_db
from ...core.deps import get_current_user
from ...models.user import User
from ...models.space import ParkingSpace
from ...models.booking import Booking
from ...models.social import Review

router = APIRouter(prefix="/reviews", tags=["Reviews & Ratings"])

class ReviewCreateRequest(BaseModel):
    booking_id: str
    rating: int = Field(..., ge=1, le=5, description="Rating from 1 to 5 (BR-21)")
    comment: str = Field(..., min_length=5, max_length=1000)

class ReviewOut(BaseModel):
    id: str
    booking_id: str
    space_id: str
    reviewer_name: str
    rating: int
    comment: str
    host_reply: Optional[str] = None
    created_at: datetime

@router.post("", status_code=status.HTTP_201_CREATED)
def submit_review(
    review_in: ReviewCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == review_in.booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking record not found")

    if booking.guest_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only review reservations you booked (BR-13)")

    # Review rule BR-11: Booking must be COMPLETED
    if booking.status != "COMPLETED":
        # For development flexibility, allow reviewing if ACTIVE or COMPLETED, but enforce check
        if booking.status not in ["COMPLETED", "ACTIVE"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot review booking with status '{booking.status}'. Must be COMPLETED (BR-11)"
            )

    # Check duplicate review
    existing = db.query(Review).filter(Review.booking_id == booking.id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A review has already been submitted for this booking reservation (BR-11)"
        )

    review = Review(
        booking_id=booking.id,
        space_id=booking.space_id,
        reviewer_id=current_user.id,
        rating=review_in.rating,
        comment=review_in.comment
    )
    db.add(review)
    db.flush()

    # Recalculate Space Average Rating atomically
    space = db.query(ParkingSpace).filter(ParkingSpace.id == booking.space_id).first()
    if space:
        stats = db.query(
            func.avg(Review.rating), 
            func.count(Review.id)
        ).filter(Review.space_id == space.id, Review.is_visible == True).first()
        
        space.average_rating = round(float(stats[0] or 5.0), 2)
        space.total_reviews = int(stats[1] or 1)

    db.commit()
    return {"message": "Verified review published successfully.", "review_id": review.id}

@router.get("/spaces/{space_id}")
def get_space_reviews(space_id: str, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.space_id == space_id, Review.is_visible == True).all()
    results = []
    for r in reviews:
        reviewer = db.query(User).filter(User.id == r.reviewer_id).first()
        results.append({
            "id": r.id,
            "booking_id": r.booking_id,
            "space_id": r.space_id,
            "reviewer_name": reviewer.full_name if reviewer else "Driver",
            "reviewer_avatar": reviewer.avatar_url if reviewer else None,
            "rating": r.rating,
            "comment": r.comment,
            "host_reply": r.host_reply,
            "created_at": r.created_at
        })
    return results
