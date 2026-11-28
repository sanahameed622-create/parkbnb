import unittest
from datetime import datetime, timezone, timedelta
from starlette.testclient import TestClient
from app.main import app
from app.core.security import create_access_token

class ParkbnbBackendTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.guest_token = create_access_token({"sub": "usr-guest-01", "role": "GUEST"})
        cls.host_token = create_access_token({"sub": "usr-host-01", "role": "HOST"})
        cls.admin_token = create_access_token({"sub": "usr-admin-01", "role": "ADMIN"})

    # --- 1. AUTHENTICATION & RBAC TESTS ---
    def test_01_login_success(self):
        res = self.client.post("/api/v1/auth/login", json={
            "email": "zainab@parkbnb.test",
            "password": "password123"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["role"], "GUEST")
        self.assertEqual(data["email"], "zainab@parkbnb.test")

    def test_02_login_invalid_password(self):
        res = self.client.post("/api/v1/auth/login", json={
            "email": "zainab@parkbnb.test",
            "password": "wrongpassword"
        })
        self.assertEqual(res.status_code, 401)

    def test_03_authenticated_me_profile(self):
        res = self.client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {self.guest_token}"}
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["full_name"], "Zainab Ahmed")

    def test_04_unauthenticated_request_rejected(self):
        res = self.client.get("/api/v1/auth/me")
        self.assertEqual(res.status_code, 401)

    # --- 2. PRICING & QUOTE ENGINE TESTS ---
    def test_05_quote_math_and_platform_fee(self):
        now = datetime.now(timezone.utc)
        start_at = (now + timedelta(days=2)).isoformat()
        end_at = (now + timedelta(days=2, hours=3)).isoformat()

        res = self.client.post("/api/v1/bookings/quote", json={
            "space_id": "sp-1",
            "start_at": start_at,
            "end_at": end_at
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["billable_hours"], 3.0)
        self.assertEqual(data["hourly_rate"], 150.0)
        self.assertEqual(data["base_amount"], 450.0)
        self.assertEqual(data["platform_fee"], 45.0) # BR-10: 10%
        self.assertEqual(data["total_amount"], 495.0)
        self.assertTrue(data["available"])

    def test_06_invalid_booking_times_rejected(self):
        now = datetime.now(timezone.utc)
        start_at = (now + timedelta(hours=4)).isoformat()
        end_at = (now + timedelta(hours=2)).isoformat() # End before start

        res = self.client.post("/api/v1/bookings/quote", json={
            "space_id": "sp-1",
            "start_at": start_at,
            "end_at": end_at
        })
        self.assertEqual(res.status_code, 422) # BR-04

    # --- 3. CONCURRENCY & ZERO OVERLAP TESTS ---
    def test_07_hold_creation_and_overlap_rejection(self):
        import random
        now = datetime.now(timezone.utc)
        base = now + timedelta(days=random.randint(20, 500))
        start_a = base.replace(hour=10, minute=0, second=0).isoformat()
        end_a = base.replace(hour=14, minute=0, second=0).isoformat()

        # Step 1: Hold Interval A (10:00 - 14:00)
        res1 = self.client.post(
            "/api/v1/bookings/holds",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={"space_id": "sp-1", "start_at": start_a, "end_at": end_a}
        )
        self.assertEqual(res1.status_code, 201)
        hold_id = res1.json()["hold_id"]

        # Step 2: Overlapping Hold Interval B (12:00 - 16:00)
        start_b = base.replace(hour=12, minute=0, second=0).isoformat()
        end_b = base.replace(hour=16, minute=0, second=0).isoformat()
        res2 = self.client.post(
            "/api/v1/bookings/holds",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={"space_id": "sp-1", "start_at": start_b, "end_at": end_b}
        )
        # Must be rejected with HTTP 409 Conflict per BR-03
        self.assertEqual(res2.status_code, 409)
        self.assertIn("already reserved or held", res2.json()["detail"])

        # Step 3: Non-Overlapping Hold Interval C (15:00 - 18:00)
        start_c = base.replace(hour=15, minute=0, second=0).isoformat()
        end_c = base.replace(hour=18, minute=0, second=0).isoformat()
        res3 = self.client.post(
            "/api/v1/bookings/holds",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={"space_id": "sp-1", "start_at": start_c, "end_at": end_c}
        )
        self.assertEqual(res3.status_code, 201)

    def test_08_booking_creation_and_checkin_pin(self):
        import random
        now = datetime.now(timezone.utc)
        base = now + timedelta(days=random.randint(50, 10000))
        start_at = base.replace(hour=8, minute=0, second=0).isoformat()
        end_at = base.replace(hour=10, minute=0, second=0).isoformat()

        res = self.client.post(
            "/api/v1/bookings",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={
                "space_id": "sp-2",
                "start_at": start_at,
                "end_at": end_at,
                "vehicle_plate": "TEST-8899",
                "vehicle_model": "Toyota Prado"
            }
        )
        self.assertEqual(res.status_code, 201)
        booking = res.json()
        self.assertEqual(booking["status"], "CONFIRMED")
        self.assertEqual(len(booking["check_in_pin"]), 4)
        self.assertTrue(booking["booking_reference"].startswith("PKB-"))

    # --- 4. FINANCIAL SIMULATION & LEDGER TESTS ---
    def test_09_guest_cannot_view_admin_ledger(self):
        res = self.client.get(
            "/api/v1/payments/ledger",
            headers={"Authorization": f"Bearer {self.guest_token}"}
        )
        self.assertEqual(res.status_code, 403) # RBAC check BR-09

    def test_10_admin_can_view_double_entry_ledger(self):
        res = self.client.get(
            "/api/v1/payments/ledger",
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )
        self.assertEqual(res.status_code, 200)
        entries = res.json()
        self.assertGreaterEqual(len(entries), 3)
        accounts = [e["account_type"] for e in entries]
        self.assertIn("GUEST_ESCROW", accounts)
        self.assertIn("PLATFORM_REVENUE", accounts)
        self.assertIn("HOST_PAYABLE", accounts)

    def test_11_host_payout_threshold_enforced(self):
        # BR-25: Minimum payout threshold is Rs. 500
        res = self.client.post(
            "/api/v1/payments/payouts",
            headers={"Authorization": f"Bearer {self.host_token}"},
            json={"amount": 200.0} # Below 500
        )
        self.assertEqual(res.status_code, 422)

    # --- 5. CONTROLLED AI ASSISTANT TOOL TESTS ---
    def test_12_ai_assistant_ev_discovery(self):
        res = self.client.post(
            "/api/v1/ai/chat",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={"message": "Find EV charging parking spots near Model Town"}
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["tool_executed"], "search_parking_spaces")
        self.assertIn("spaces", data["data"])

    def test_13_ai_assistant_pricing_math(self):
        res = self.client.post(
            "/api/v1/ai/chat",
            headers={"Authorization": f"Bearer {self.guest_token}"},
            json={"message": "Estimate parking cost for 4 hours"}
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["tool_executed"], "estimate_parking_cost")
        self.assertEqual(data["data"]["total_amount"], 660.0)

if __name__ == "__main__":
    unittest.main()
