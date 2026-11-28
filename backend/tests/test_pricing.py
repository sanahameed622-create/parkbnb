from datetime import datetime, timezone, timedelta

def test_quote_calculation_math(client):
    now = datetime.now(timezone.utc)
    start_at = (now + timedelta(days=2)).isoformat()
    end_at = (now + timedelta(days=2, hours=3)).isoformat()

    response = client.post("/api/v1/bookings/quote", json={
        "space_id": "sp-1",
        "start_at": start_at,
        "end_at": end_at
    })
    assert response.status_code == 200
    data = response.json()
    assert data["billable_hours"] == 3.0
    assert data["hourly_rate"] == 150.0
    # Base: 3 * 150 = 450
    assert data["base_amount"] == 450.0
    # 10% Platform fee BR-10: 45
    assert data["platform_fee"] == 45.0
    # Total: 495
    assert data["total_amount"] == 495.0
    assert data["available"] is True

def test_quote_invalid_times_rejected(client):
    now = datetime.now(timezone.utc)
    # End time before start time
    start_at = (now + timedelta(hours=3)).isoformat()
    end_at = (now + timedelta(hours=1)).isoformat()

    response = client.post("/api/v1/bookings/quote", json={
        "space_id": "sp-1",
        "start_at": start_at,
        "end_at": end_at
    })
    assert response.status_code == 422
