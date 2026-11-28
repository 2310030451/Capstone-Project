from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from bson import ObjectId
from fastapi.testclient import TestClient

import app.main as main


@pytest.fixture
def client(monkeypatch):
    fake_user = {
        "_id": ObjectId(),
        "email": "receptionist@petclinic.com",
        "name": "Alice Receptionist",
        "password": "mock-hash-for-unit-test",
        "role": "receptionist"
    }

    fake_users = SimpleNamespace(
        find_one=AsyncMock(return_value=fake_user)
    )
    fake_db = SimpleNamespace(users=fake_users)

    monkeypatch.setattr(main, "db", fake_db)
    monkeypatch.setattr(main, "seed_db", AsyncMock())
    monkeypatch.setattr(main, "verify_password", lambda plain, hashed: True)

    with TestClient(main.app) as test_client:
        yield test_client


def test_login_success(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "receptionist@petclinic.com",
            "password": "unit-test-input-only"
        }
    )

    assert response.status_code == 200

    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["role"] == "receptionist"


def test_login_unknown_user(client, monkeypatch):
    fake_users = SimpleNamespace(
        find_one=AsyncMock(return_value=None)
    )
    monkeypatch.setattr(main, "db", SimpleNamespace(users=fake_users))

    response = client.post(
        "/api/auth/login",
        json={
            "email": "unknown@petclinic.com",
            "password": "unit-test-input-only"
        }
    )

    assert response.status_code == 401

@pytest.mark.parametrize(
    "role,method,path,payload",
    [
        (
            "veterinarian", "POST", "/api/owners",
            {"name": "Test Owner", "phone": "9876543210",
             "email": "owner@test.com", "address": "Hyderabad"}
        ),
        ("veterinarian", "GET", "/api/owners", None),
        (
            "veterinarian", "POST", "/api/pets",
            {"owner_id": "507f1f77bcf86cd799439011",
             "name": "Tommy", "species": "Dog", "breed": "Labrador",
             "age": 3, "gender": "Male", "weight": 15.5}
        ),
        ("veterinarian", "GET", "/api/pets", None),
        (
            "veterinarian", "POST", "/api/appointments",
            {"pet_id": "507f1f77bcf86cd799439011",
             "vet_id": "507f1f77bcf86cd799439012",
             "appointment_date": "2026-12-01",
             "time_slot": "10:00", "reason": "Checkup"}
        ),
        (
            "veterinarian", "PUT",
            "/api/appointments/507f1f77bcf86cd799439011/cancel", None
        ),
        (
            "veterinarian", "POST", "/api/bills",
            {"pet_id": "507f1f77bcf86cd799439011",
             "items": [{"description": "Checkup", "amount": 500}],
             "tax": 5}
        ),
        (
            "receptionist", "POST", "/api/medical-records",
            {"pet_id": "507f1f77bcf86cd799439011",
             "diagnosis": "Healthy", "notes": "Routine checkup"}
        ),
        (
            "receptionist", "POST", "/api/prescriptions",
            {"pet_id": "507f1f77bcf86cd799439011",
             "items": [{"medication": "Medicine A",
                        "dosage": "1 tablet", "duration": "5 days"}]}
        ),
    ]
)
def test_role_permissions_forbidden(client, role, method, path, payload):
    fake_user = {
        "id": str(ObjectId()),
        "email": f"{role}@petclinic.com",
        "name": f"Test {role}",
        "role": role
    }

    client.app.dependency_overrides[main.get_current_user] = lambda: fake_user

    try:
        response = client.request(method, path, json=payload)
    finally:
        client.app.dependency_overrides.pop(main.get_current_user, None)

    assert response.status_code == 403, (
        f"{role} should not be allowed to {method} {path}. "
        f"Received {response.status_code}: {response.text}"
    )
