import uuid
from datetime import datetime, timezone, timedelta
from ..core.database import Base, engine, SessionLocal
from ..core.security import hash_password
from ..models import (
    User, HostProfile, GuestProfile,
    ParkingSpace, ParkingPhoto, ParkingFeature,
    Booking, PaymentRecord, FinancialLedger, Review
)

def seed_database():
    print("Creating all database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(User).filter_by(email="zainab@parkbnb.test").first():
            print("Database already contains seed data. Skipping seed.")
            return

        print("Seeding features...")
        features = [
            ParkingFeature(code="EV_CHARGING", label="Level 2 EV Charging (7.4 kW)", icon_name="Zap"),
            ParkingFeature(code="GATED_ACCESS", label="Automated Gated Access", icon_name="Lock"),
            ParkingFeature(code="CCTV_247", label="24/7 HD CCTV Surveillance", icon_name="ShieldCheck"),
            ParkingFeature(code="COVERED_ROOF", label="Weather-Proof Covered Roof", icon_name="Umbrella"),
            ParkingFeature(code="PAVED_SURFACE", label="Smooth Paved Concrete", icon_name="CheckCircle2"),
            ParkingFeature(code="LIGHTED_LOT", label="High-Output Night Lighting", icon_name="Sun"),
            ParkingFeature(code="SECURITY_GUARD", label="On-Site Security Attendant", icon_name="UserCheck"),
            ParkingFeature(code="ACCESSIBLE_ADA", label="ADA Accessible / Step-Free", icon_name="Heart"),
        ]
        db.add_all(features)
        db.flush()

        print("Seeding users...")
        # 1. Guest User
        guest_user = User(
            id="usr-guest-01",
            email="zainab@parkbnb.test",
            password_hash=hash_password("password123"),
            full_name="Zainab Ahmed",
            phone_number="+92 300 1234567",
            role="GUEST",
            status="ACTIVE",
            avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
        )
        guest_prof = GuestProfile(
            user_id="usr-guest-01",
            default_vehicle_plate="BWP-8492",
            default_vehicle_model="Honda Civic (White)"
        )
        db.add(guest_user)
        db.add(guest_prof)

        # 2. Host User
        host_user = User(
            id="usr-host-01",
            email="tariq@parkbnb.test",
            password_hash=hash_password("password123"),
            full_name="Tariq Mehmood",
            phone_number="+92 321 7654321",
            role="HOST",
            status="ACTIVE",
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        )
        host_prof = HostProfile(
            id="host-101",
            user_id="usr-host-01",
            bio="Hospital district resident offering safe, off-street parking for visitors and staff.",
            identity_verified=True,
            payout_account_title="Tariq Mehmood",
            payout_account_number="PK44HABB000123456789"
        )
        db.add(host_user)
        db.add(host_prof)

        # 3. Admin User
        admin_user = User(
            id="usr-admin-01",
            email="admin@parkbnb.test",
            password_hash=hash_password("admin123"),
            full_name="Farhan Zaidi (Admin)",
            phone_number="+92 333 9988776",
            role="ADMIN",
            status="ACTIVE",
            avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
        )
        db.add(admin_user)
        db.flush()

        print("Seeding parking spaces...")
        space1 = ParkingSpace(
            id="sp-1",
            host_id="host-101",
            title="Secure Gated Driveway near Victoria Hospital",
            description="Paved, fully fenced driveway with automated gate access and 24/7 HD security surveillance. Located just 2 minutes walking distance from emergency entrance.",
            space_type="DRIVEWAY",
            address_street="Circular Road, Near Gate 2",
            address_city="Bahawalpur",
            address_state="Punjab",
            latitude=29.3956,
            longitude=71.6836,
            hourly_rate=150.0,
            daily_rate=1200.0,
            clearance_height_meters=2.8,
            status="ACTIVE",
            min_booking_hours=1,
            access_instructions="Gate code is 4821. Park on the right bay clearly marked with Parkbnb stencil #1.",
            average_rating=4.92,
            total_reviews=48
        )
        photo1 = ParkingPhoto(
            space_id="sp-1",
            photo_url="https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80",
            is_cover=True
        )
        space1.features = [features[1], features[2], features[4], features[5]] # GATED, CCTV, PAVED, LIGHTED
        db.add(space1)
        db.add(photo1)

        space2 = ParkingSpace(
            id="sp-2",
            host_id="host-101",
            title="EV Ready Covered Garage in Model Town A",
            description="Spacious climate-sheltered garage equipped with dedicated Level 2 EV charging station (7.4 kW Type-2 plug). High ceiling clearance suitable for tall SUVs.",
            space_type="GARAGE",
            address_street="Street 7, Sector B, Model Town",
            address_city="Bahawalpur",
            address_state="Punjab",
            latitude=29.3820,
            longitude=71.6750,
            hourly_rate=220.0,
            daily_rate=1800.0,
            clearance_height_meters=3.2,
            status="ACTIVE",
            min_booking_hours=1,
            access_instructions="Smart keypad on garage wall. Enter your 6-digit reservation PIN.",
            average_rating=4.88,
            total_reviews=32
        )
        photo2 = ParkingPhoto(
            space_id="sp-2",
            photo_url="https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&auto=format&fit=crop&q=80",
            is_cover=True
        )
        space2.features = [features[0], features[3], features[2]] # EV, COVERED, CCTV
        db.add(space2)
        db.add(photo2)

        db.flush()

        print("Seeding initial booking & financial ledger...")
        now = datetime.now(timezone.utc)
        booking1 = Booking(
            id="bk-901",
            booking_reference="PKB-77492",
            space_id="sp-1",
            guest_id="usr-guest-01",
            start_at=now - timedelta(hours=1),
            end_at=now + timedelta(hours=2),
            billable_hours=3.0,
            hourly_rate=150.0,
            base_amount=450.0,
            platform_fee=45.0,
            total_amount=495.0,
            status="ACTIVE",
            check_in_pin="4821",
            gate_code="4821",
            vehicle_plate="BWP-8492",
            vehicle_model="Honda Civic (White)"
        )
        db.add(booking1)

        payment1 = PaymentRecord(
            booking_id="bk-901",
            guest_id="usr-guest-01",
            transaction_ref="TX-SIM-84920",
            amount=495.0,
            status="SUCCESS"
        )
        db.add(payment1)

        # Balanced double-entry financial ledger entries (BR-16)
        ledger1 = FinancialLedger(
            transaction_ref="TX-SIM-84920",
            booking_id="bk-901",
            account_type="GUEST_ESCROW",
            entry_type="CREDIT",
            amount=495.0,
            description="Simulated card payment received from guest Zainab Ahmed"
        )
        ledger2 = FinancialLedger(
            transaction_ref="TX-SIM-84921",
            booking_id="bk-901",
            account_type="PLATFORM_REVENUE",
            entry_type="CREDIT",
            amount=45.0,
            description="10% Platform commission on booking PKB-77492"
        )
        ledger3 = FinancialLedger(
            transaction_ref="TX-SIM-84922",
            booking_id="bk-901",
            account_type="HOST_PAYABLE",
            entry_type="CREDIT",
            amount=450.0,
            description="Host net earning escrowed for Tariq Mehmood"
        )
        db.add_all([ledger1, ledger2, ledger3])

        review1 = Review(
            booking_id="bk-901",
            space_id="sp-1",
            reviewer_id="usr-guest-01",
            rating=5,
            comment="Exceptional parking spot! Finding parking near Victoria Hospital used to be a nightmare. Gate opened smoothly.",
            host_reply="Thank you Zainab! Glad the hospital visit went smoothly for your family."
        )
        db.add(review1)

        db.commit()
        print("Database seed completed successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
