import pytest
from starlette.testclient import TestClient
from app.main import app
from app.core.security import create_access_token

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

@pytest.fixture
def guest_token():
    return create_access_token({"sub": "usr-guest-01", "role": "GUEST"})

@pytest.fixture
def host_token():
    return create_access_token({"sub": "usr-host-01", "role": "HOST"})

@pytest.fixture
def admin_token():
    return create_access_token({"sub": "usr-admin-01", "role": "ADMIN"})
