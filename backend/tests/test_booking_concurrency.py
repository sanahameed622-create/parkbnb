from datetime import datetime, timezone, timedelta

def test_hold_creation_and_overlap_rejection(client, guest_token):
    now = datetime.now(timezone.utc)
    # Interval A: 5 days from now, 10:00 to 14:00
    base_date = now + timedelta(days=5)
    start_a = base_date.replace(hour=10, minute=0, second=0).isoformat()
    end_a = base_date.replace(hour=14, minute=0, second=0).isoformat()

    # 1. Create Hold on Interval A
    res1 = client.post(
        "/api/v1/bookings/holds",
        headers={"Authorization": f"Bearer {guest_token}"},
        json={"space_id": "sp-1", "start_at": start_a, "end_at": end_a}
    )
    assert res1.status_code == 201
    hold_data = res1.json()
    assert "hold_id" in hold_data

    # 2. Attempt Overlapping Hold (Interval B: 12:00 to 16:00 -> overlaps with 10:00-14:00)
    start_b = base_date.replace(hour=12, minute=0, second=0).isoformat()
    end_b = base_date.replace(hour=16, minute=0, second=0).isoformat()

    res2 = client.post(
        "/api/v1/bookings/holds",
        headers={"Authorization": f"Bearer {guest_token}"},
        json={"space_id": "sp-1", "start_at": start_b, "end_at": end_b}
    )
    # Must be rejected with HTTP 409 Conflict (BR-03)
    assert res2.status_code == 409
    assert "already reserved or held" in res2.json()["detail"]

    # 3. Attempt Non-Overlapping Hold (Interval C: 15:00 to 18:00 -> zero overlap)
    start_c = base_date.replace(hour=15, minute=0, second=0).isoformat()
    end_c = base_date.replace(hour=18, minute=0, second=0).isoformat()

    res3 = client.post(
        "/api/v1/bookings/holds",
        headers={"Authorization": f"Bearer {guest_token}"},
        json={"space_id": "sp-1", "start_at": start_c, "end_at": end_c}
    )
    # Non-overlapping interval must succeed
    assert res3.status_code == 201

def test_booking_creation_and_pin_generation(client, guest_token):
    now = datetime.now(timezone.utc)
    base_date = now + timedelta(days=6)
    start_at = base_date.replace(hour=9, minute=0, second=0).isoformat()
    end_at = base_date.replace(hour=11, minute=0, second=0).isoformat()

    res = client.post(
        "/api/v1/bookings",
        headers={"Authorization": f"Bearer {guest_token}"},
        json={
            "space_id": "sp-2",
            "start_at": start_at,
            "end_at": end_at,
            "vehicle_plate": "TEST-1234",
            "vehicle_model": "Tesla Model 3"
        }
    )
    assert res.status_code == 201
    booking = res.json()
    assert booking["status"] == "CONFIRMED"
    assert len(booking["check_in_pin"]) == 4
    assert booking["booking_reference"].startswith("PKB-")
