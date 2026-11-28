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
            print("Database already contains seed data. Ensuring multi-city spaces...")
            ensure_multi_city_spaces(db)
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
        ensure_multi_city_spaces(db)
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()

def ensure_multi_city_spaces(db):
    try:
        host = db.query(HostProfile).filter_by(id="host-101").first()
        if not host:
            return

        features_map = {f.code: f for f in db.query(ParkingFeature).all()}
        ev = features_map.get("EV_CHARGING")
        cctv = features_map.get("CCTV_247")
        gated = features_map.get("GATED_ACCESS")
        covered = features_map.get("COVERED_ROOF")
        paved = features_map.get("PAVED_SURFACE")
        guard = features_map.get("SECURITY_GUARD")

        multi_city_spaces = [
            {
                "id": "sp-lhr-1",
                "host_id": "host-101",
                "title": "Executive EV Ready Garage - MM Alam Road, Gulberg III",
                "description": "Premium automated covered bay with Level 2 EV charging right on MM Alam Road. 24/7 CCTV surveillance, smooth paved surface, keyless PIN entry. Perfect for shopping, corporate visits, and dinner.",
                "space_type": "GARAGE",
                "address_street": "MM Alam Road, Gulberg III",
                "address_city": "Lahore",
                "address_state": "Punjab",
                "latitude": 31.5102,
                "longitude": 74.3441,
                "hourly_rate": 250.0,
                "daily_rate": 2000.0,
                "clearance_height_meters": 3.0,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Smart keypad beside entrance gate. Enter your 6-digit Parkbnb pass PIN.",
                "average_rating": 4.96,
                "total_reviews": 84,
                "photo": "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80",
                "features": [ev, cctv, covered, paved]
            },
            {
                "id": "sp-lhr-2",
                "host_id": "host-101",
                "title": "Secure Gated Commercial Bay - DHA Phase 5 Commercial",
                "description": "Spacious off-street parking bay in DHA Phase 5 central commercial zone. Guarded entrance, wide bays for luxury sedans and full-size SUVs.",
                "space_type": "COMMERCIAL_FACILITY",
                "address_street": "Main Boulevard, Phase 5 DHA",
                "address_city": "Lahore",
                "address_state": "Punjab",
                "latitude": 31.4687,
                "longitude": 74.4026,
                "hourly_rate": 180.0,
                "daily_rate": 1500.0,
                "clearance_height_meters": 3.5,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Show your Parkbnb digital reservation to the uniform security guard at Barrier 1.",
                "average_rating": 4.90,
                "total_reviews": 56,
                "photo": "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80",
                "features": [gated, guard, cctv, paved]
            },
            {
                "id": "sp-khi-1",
                "host_id": "host-101",
                "title": "Sea View Promenade Secure Driveway - Clifton Block 4",
                "description": "Private walled driveway in prestigious Clifton Block 4, 3 minutes walk to beach promenade and restaurants. CCTV monitoring and dedicated security attendant.",
                "space_type": "DRIVEWAY",
                "address_street": "Khayaban-e-Shamsheer, Clifton Block 4",
                "address_city": "Karachi",
                "address_state": "Sindh",
                "latitude": 24.8138,
                "longitude": 67.0300,
                "hourly_rate": 200.0,
                "daily_rate": 1600.0,
                "clearance_height_meters": 2.8,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Gate is automated. Use Bluetooth unlock or speak to attendant citing booking PIN.",
                "average_rating": 4.93,
                "total_reviews": 72,
                "photo": "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&auto=format&fit=crop&q=80",
                "features": [gated, cctv, guard, paved]
            },
            {
                "id": "sp-khi-2",
                "host_id": "host-101",
                "title": "Corporate Underground Reserved Bay - Shahrah-e-Faisal",
                "description": "Reserved subterranean parking slot in modern business tower on Shahrah-e-Faisal. Direct elevator access, EV fast charger, climate control.",
                "space_type": "GARAGE",
                "address_street": "Shahrah-e-Faisal, PECHS Block 6",
                "address_city": "Karachi",
                "address_state": "Sindh",
                "latitude": 24.8615,
                "longitude": 67.0724,
                "hourly_rate": 220.0,
                "daily_rate": 1800.0,
                "clearance_height_meters": 2.7,
                "status": "ACTIVE",
                "min_booking_hours": 2,
                "access_instructions": "Scan QR pass at basement barrier B2.",
                "average_rating": 4.87,
                "total_reviews": 41,
                "photo": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop&q=80",
                "features": [ev, covered, cctv, guard]
            },
            {
                "id": "sp-isb-1",
                "host_id": "host-101",
                "title": "Blue Area Executive Covered Garage - Near Centaurus",
                "description": "Climate-sheltered private garage space in the heart of Islamabad Blue Area. Step-free access, 24/7 security patrol, CCTV, and EV charging station.",
                "space_type": "GARAGE",
                "address_street": "Jinnah Avenue, Blue Area",
                "address_city": "Islamabad",
                "address_state": "Federal",
                "latitude": 33.7077,
                "longitude": 73.0551,
                "hourly_rate": 280.0,
                "daily_rate": 2200.0,
                "clearance_height_meters": 3.0,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Smart lock code 9132. Stall #3 on the left.",
                "average_rating": 4.98,
                "total_reviews": 95,
                "photo": "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80",
                "features": [ev, covered, gated, cctv, guard]
            },
            {
                "id": "sp-isb-2",
                "host_id": "host-101",
                "title": "F-7 Jinnah Super Market Off-Street Driveway",
                "description": "Quiet, paved residential driveway 90 meters from Jinnah Super Market (F-7 Markaz). Skip market traffic hassle and park in a safe gated compound.",
                "space_type": "DRIVEWAY",
                "address_street": "Street 14, Sector F-7/2",
                "address_city": "Islamabad",
                "address_state": "Federal",
                "latitude": 33.7215,
                "longitude": 73.0573,
                "hourly_rate": 210.0,
                "daily_rate": 1700.0,
                "clearance_height_meters": 2.9,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Gate is unlocked during reservation window. Pull in on left side.",
                "average_rating": 4.89,
                "total_reviews": 38,
                "photo": "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80",
                "features": [gated, cctv, paved]
            },
            {
                "id": "sp-rwp-1",
                "host_id": "host-101",
                "title": "Saddar Cantt Station Shaded Parking Lot",
                "description": "Protected shaded parking inside secured commercial compound adjacent to Saddar metro and shopping centers. 24/7 attendant.",
                "space_type": "COVERED_BAY",
                "address_street": "Bank Road, Saddar",
                "address_city": "Rawalpindi",
                "address_state": "Punjab",
                "latitude": 33.5960,
                "longitude": 73.0538,
                "hourly_rate": 160.0,
                "daily_rate": 1300.0,
                "clearance_height_meters": 2.6,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Show booking receipt on your phone to guard at booth.",
                "average_rating": 4.82,
                "total_reviews": 29,
                "photo": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80",
                "features": [covered, guard, paved]
            },
            {
                "id": "sp-mul-1",
                "host_id": "host-101",
                "title": "Bosan Road Secure Gated Driveway - Multan Cantt",
                "description": "Wide concrete driveway in peaceful neighborhood off Bosan Road. Close to Gol Bagh and Cantt market. Full CCTV and night illumination.",
                "space_type": "DRIVEWAY",
                "address_street": "Bosan Road, Near Gol Bagh",
                "address_city": "Multan",
                "address_state": "Punjab",
                "latitude": 30.2244,
                "longitude": 71.4883,
                "hourly_rate": 150.0,
                "daily_rate": 1200.0,
                "clearance_height_meters": 3.0,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Enter gate code 1048.",
                "average_rating": 4.91,
                "total_reviews": 23,
                "photo": "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&auto=format&fit=crop&q=80",
                "features": [gated, cctv, paved]
            },
            {
                "id": "sp-fsd-1",
                "host_id": "host-101",
                "title": "D-Ground Commercial Plaza Spot",
                "description": "Safe off-street parking bay near D-Ground shopping and dining center. Security guard on duty, clean paved lot.",
                "space_type": "COMMERCIAL_FACILITY",
                "address_street": "Jaranwala Road, D-Ground",
                "address_city": "Faisalabad",
                "address_state": "Punjab",
                "latitude": 31.4187,
                "longitude": 73.0791,
                "hourly_rate": 170.0,
                "daily_rate": 1400.0,
                "clearance_height_meters": 2.8,
                "status": "ACTIVE",
                "min_booking_hours": 1,
                "access_instructions": "Pull into parking bay marked Parkbnb #4.",
                "average_rating": 4.79,
                "total_reviews": 17,
                "photo": "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80",
                "features": [guard, cctv, paved]
            },
            {
                "id": "sp-dxb-1",
                "host_id": "host-101",
                "title": "Downtown Dubai High-Rise Covered Bay - Business Bay",
                "description": "Reserved subterranean parking bay in Business Bay, walking distance to Dubai Mall & Burj Khalifa. Automated RFID barrier and 24/7 security.",
                "space_type": "GARAGE",
                "address_street": "Marasi Drive, Business Bay",
                "address_city": "Dubai",
                "address_state": "Dubai",
                "latitude": 25.1857,
                "longitude": 55.2729,
                "hourly_rate": 450.0,
                "daily_rate": 3500.0,
                "clearance_height_meters": 2.4,
                "status": "ACTIVE",
                "min_booking_hours": 2,
                "access_instructions": "Take barrier ticket and show Parkbnb QR code to reception concierge.",
                "average_rating": 4.97,
                "total_reviews": 112,
                "photo": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop&q=80",
                "features": [ev, covered, gated, cctv, guard]
            },
            {
                "id": "sp-lon-1",
                "host_id": "host-101",
                "title": "Westminster Shaded Off-Street Parking - Central London",
                "description": "Rare private off-street bay in Central London near Victoria and Westminster. Out of Congestion Zone border, secure keypad gate.",
                "space_type": "DRIVEWAY",
                "address_street": "Strutton Ground, Westminster",
                "address_city": "London",
                "address_state": "Greater London",
                "latitude": 51.4975,
                "longitude": -0.1357,
                "hourly_rate": 600.0,
                "daily_rate": 4800.0,
                "clearance_height_meters": 2.5,
                "status": "ACTIVE",
                "min_booking_hours": 2,
                "access_instructions": "Electronic bollard lowers automatically when booking window starts.",
                "average_rating": 4.95,
                "total_reviews": 68,
                "photo": "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80",
                "features": [cctv, gated, paved]
            }
        ]

        for item in multi_city_spaces:
            existing = db.query(ParkingSpace).filter_by(id=item["id"]).first()
            if not existing:
                space = ParkingSpace(
                    id=item["id"],
                    host_id=item["host_id"],
                    title=item["title"],
                    description=item["description"],
                    space_type=item["space_type"],
                    address_street=item["address_street"],
                    address_city=item["address_city"],
                    address_state=item["address_state"],
                    latitude=item["latitude"],
                    longitude=item["longitude"],
                    hourly_rate=item["hourly_rate"],
                    daily_rate=item["daily_rate"],
                    clearance_height_meters=item["clearance_height_meters"],
                    status=item["status"],
                    min_booking_hours=item["min_booking_hours"],
                    access_instructions=item["access_instructions"],
                    average_rating=item["average_rating"],
                    total_reviews=item["total_reviews"]
                )
                space.features = [f for f in item["features"] if f]
                photo = ParkingPhoto(space_id=item["id"], photo_url=item["photo"], is_cover=True)
                db.add(space)
                db.add(photo)

        db.commit()
        print("Multi-city parking spaces successfully ensured in database.")
    except Exception as err:
        print(f"Notice in ensure_multi_city_spaces: {err}")
        db.rollback()

if __name__ == "__main__":
    seed_database()
