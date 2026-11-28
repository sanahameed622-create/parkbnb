def test_login_success(client):
    response = client.post("/api/v1/auth/login", json={
        "email": "zainab@parkbnb.test",
        "password": "password123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "GUEST"
    assert data["email"] == "zainab@parkbnb.test"

def test_login_invalid_password(client):
    response = client.post("/api/v1/auth/login", json={
        "email": "zainab@parkbnb.test",
        "password": "wrongpassword"
    })
    assert response.status_code == 401

def test_get_current_user_profile(client, guest_token):
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {guest_token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "Zainab Ahmed"
    assert data["role"] == "GUEST"

def test_unauthenticated_request_rejected(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
