from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
import math
from ...core.database import get_db
from ...core.deps import get_current_user, require_role
from ...models.user import User, HostProfile
from ...models.space import ParkingSpace, ParkingPhoto, ParkingFeature, space_features
from ...schemas.space import ParkingSpaceCreate, ParkingSpaceUpdate, ParkingSpaceOut

router = APIRouter(prefix="/spaces", tags=["Parking Spaces"])

def format_space_out(space: ParkingSpace) -> dict:
    host_name = space.host.user.full_name if space.host and space.host.user else "Verified Host"
    host_avatar = space.host.user.avatar_url if space.host and space.host.user else None
    
    photo_urls = [p.photo_url for p in space.photos] if space.photos else [
        "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80"
    ]
    feature_codes = [f.code for f in space.features] if space.features else []

    return {
        "id": space.id,
        "host_id": space.host_id,
        "host_name": host_name,
        "host_avatar": host_avatar,
        "host_rating": 4.95,
        "title": space.title,
        "description": space.description,
        "space_type": space.space_type,
        "address_street": space.address_street,
        "address_city": space.address_city,
        "address_state": space.address_state,
        "latitude": space.latitude,
        "longitude": space.longitude,
        "hourly_rate": space.hourly_rate,
        "daily_rate": space.daily_rate,
        "clearance_height_meters": space.clearance_height_meters,
        "status": space.status,
        "min_booking_hours": space.min_booking_hours,
        "access_instructions": space.access_instructions,
        "average_rating": space.average_rating,
        "total_reviews": space.total_reviews,
        "photos": photo_urls,
        "features": feature_codes,
        "created_at": space.created_at
    }

@router.get("", response_model=List[ParkingSpaceOut])
def search_spaces(
    location: Optional[str] = Query(None, description="City or landmark"),
    space_type: Optional[str] = Query(None, description="Space type filter"),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    ev_charging: Optional[bool] = Query(None),
    covered: Optional[bool] = Query(None),
    sort_by: Optional[str] = Query("PRICE_ASC", regex="^(PRICE_ASC|PRICE_DESC|RATING)$"),
    db: Session = Depends(get_db)
):
    query = db.query(ParkingSpace).filter(ParkingSpace.status == "ACTIVE") # BR-02

    if location and location.strip():
        loc_term = location.strip()
        filtered_query = query.filter(
            (ParkingSpace.address_city.ilike(f"%{loc_term}%")) |
            (ParkingSpace.address_street.ilike(f"%{loc_term}%")) |
            (ParkingSpace.address_state.ilike(f"%{loc_term}%")) |
            (ParkingSpace.title.ilike(f"%{loc_term}%")) |
            (ParkingSpace.description.ilike(f"%{loc_term}%"))
        )
        # If matches exist for location, use them. If none found yet, return all active spaces as suggestions
        if filtered_query.count() > 0:
            query = filtered_query

    if space_type and space_type != "ALL":
        query = query.filter(ParkingSpace.space_type == space_type)

    if min_price is not None:
        query = query.filter(ParkingSpace.hourly_rate >= min_price)

    if max_price is not None:
        query = query.filter(ParkingSpace.hourly_rate <= max_price)

    spaces = query.all()

    # In-memory feature filtering
    results = []
    for s in spaces:
        f_codes = [f.code for f in s.features]
        if ev_charging and "EV_CHARGING" not in f_codes:
            continue
        if covered and "COVERED_ROOF" not in f_codes and s.space_type != "GARAGE":
            continue
        results.append(s)

    # Sorting
    if sort_by == "PRICE_ASC":
        results.sort(key=lambda x: x.hourly_rate)
    elif sort_by == "PRICE_DESC":
        results.sort(key=lambda x: x.hourly_rate, reverse=True)
    elif sort_by == "RATING":
        results.sort(key=lambda x: x.average_rating, reverse=True)

    return [format_space_out(s) for s in results]

@router.get("/{space_id}", response_model=ParkingSpaceOut)
def get_space_detail(space_id: str, db: Session = Depends(get_db)):
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space:
        raise HTTPException(status_code=404, detail="Parking space not found")
    return format_space_out(space)

@router.post("", response_model=ParkingSpaceOut, status_code=status.HTTP_201_CREATED)
def create_space(
    space_in: ParkingSpaceCreate,
    current_user: User = Depends(require_role(["HOST", "ADMIN"])),
    db: Session = Depends(get_db)
):
    # Ensure user has host profile
    host_profile = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
    if not host_profile:
        host_profile = HostProfile(user_id=current_user.id)
        db.add(host_profile)
        db.flush()

    new_space = ParkingSpace(
        host_id=host_profile.id,
        title=space_in.title,
        description=space_in.description,
        space_type=space_in.space_type,
        address_street=space_in.address_street,
        address_city=space_in.address_city,
        address_state=space_in.address_state,
        latitude=space_in.latitude,
        longitude=space_in.longitude,
        hourly_rate=space_in.hourly_rate,
        daily_rate=space_in.daily_rate,
        clearance_height_meters=space_in.clearance_height_meters,
        min_booking_hours=space_in.min_booking_hours,
        access_instructions=space_in.access_instructions,
        status="PENDING" # Submitted for admin moderation per BR-02
    )

    if space_in.feature_codes:
        features = db.query(ParkingFeature).filter(ParkingFeature.code.in_(space_in.feature_codes)).all()
        new_space.features = features

    db.add(new_space)
    db.flush()

    if space_in.photo_urls:
        for idx, url in enumerate(space_in.photo_urls):
            photo = ParkingPhoto(
                space_id=new_space.id,
                photo_url=url,
                display_order=idx,
                is_cover=(idx == 0)
            )
            db.add(photo)

    db.commit()
    db.refresh(new_space)
    return format_space_out(new_space)

@router.put("/{space_id}", response_model=ParkingSpaceOut)
def update_space(
    space_id: str,
    space_in: ParkingSpaceUpdate,
    current_user: User = Depends(require_role(["HOST", "ADMIN"])),
    db: Session = Depends(get_db)
):
    space = db.query(ParkingSpace).filter(ParkingSpace.id == space_id).first()
    if not space:
        raise HTTPException(status_code=404, detail="Parking space not found")

    # Ownership check BR-07
    if current_user.role != "ADMIN":
        host_profile = db.query(HostProfile).filter(HostProfile.user_id == current_user.id).first()
        if not host_profile or space.host_id != host_profile.id:
            raise HTTPException(status_code=403, detail="You do not have permission to modify this space (BR-07)")

    update_data = space_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(space, field, value)

    db.commit()
    db.refresh(space)
    return format_space_out(space)
