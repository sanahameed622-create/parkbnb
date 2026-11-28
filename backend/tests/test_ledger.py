def test_guest_cannot_view_admin_ledger(client, guest_token):
    # Role isolation BR-09: Guests cannot inspect platform double-entry balance sheet
    response = client.get(
        "/api/v1/payments/ledger",
        headers={"Authorization": f"Bearer {guest_token}"}
    )
    assert response.status_code == 403

def test_admin_can_view_ledger(client, admin_token):
    response = client.get(
        "/api/v1/payments/ledger",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    entries = response.json()
    assert len(entries) >= 3
    # Check double-entry accounts exist
    accounts = [e["account_type"] for e in entries]
    assert "GUEST_ESCROW" in accounts
    assert "PLATFORM_REVENUE" in accounts
    assert "HOST_PAYABLE" in accounts

def test_host_payout_below_minimum_rejected(client, host_token):
    # Rule BR-25: Minimum payout threshold is Rs. 500
    response = client.post(
        "/api/v1/payments/payouts",
        headers={"Authorization": f"Bearer {host_token}"},
        json={"amount": 250.0} # Below 500
    )
    assert response.status_code == 422 # Pydantic Field ge=500 validation
