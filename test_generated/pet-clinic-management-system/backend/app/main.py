from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from bson import ObjectId

from app.config import settings
from app.database import db, seed_db, verify_password
from app.models import (
    UserLogin, UserOut, OwnerCreate, PetCreate, AppointmentCreate,
    MedicalRecordCreate, PrescriptionCreate, BillCreate
)
from app.auth import create_access_token, get_current_user, require_role

@asynccontextmanager
async def lifespan(app: FastAPI):
    await seed_db()
    yield

app = FastAPI(title="Pet Clinic Management System", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.post("/api/auth/login")
async def login(form_data: UserLogin):
    user = await db.users.find_one({"email": form_data.email})
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    token = create_access_token({"sub": user["email"], "role": user["role"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "email": user["email"],
            "name": user["name"],
            "role": user["role"]
        }
    }

@app.get("/api/auth/me", response_model=UserOut)
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# --- Owners and Pets ---
@app.post("/api/owners")
async def create_owner(owner: OwnerCreate, current_user: dict = Depends(require_role("receptionist"))):
    result = await db.owners.insert_one(owner.dict())
    return {"id": str(result.inserted_id), **owner.dict()}

@app.get("/api/owners")
async def get_owners(current_user: dict = Depends(require_role("receptionist"))):
    owners = []
    cursor = db.owners.find({})
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        owners.append(doc)
    return owners

@app.post("/api/pets")
async def create_pet(pet: PetCreate, current_user: dict = Depends(require_role("receptionist"))):
    owner = await db.owners.find_one({"_id": ObjectId(pet.owner_id)})
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")
    result = await db.pets.insert_one(pet.dict())
    return {"id": str(result.inserted_id), **pet.dict()}

@app.get("/api/pets")
async def get_pets(current_user: dict = Depends(require_role("receptionist"))):
    pets = []
    cursor = db.pets.find({})
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        # fetch owner info
        owner = await db.owners.find_one({"_id": ObjectId(doc["owner_id"])})
        if owner:
            doc["owner_name"] = owner["name"]
        pets.append(doc)
    return pets

@app.get("/api/pets/{pet_id}/history")
async def get_pet_history(pet_id: str, current_user: dict = Depends(get_current_user)):
    pet = await db.pets.find_one({"_id": ObjectId(pet_id)})
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    pet["id"] = str(pet["_id"])
    del pet["_id"]

    owner = await db.owners.find_one({"_id": ObjectId(pet["owner_id"])})
    if owner:
        owner_data = {**owner, "id": str(owner["_id"])}
        owner_data.pop("_id", None)
    else:
        owner_data = None

    appointments = []
    async for appt in db.appointments.find({"pet_id": pet_id}):
        appt["id"] = str(appt["_id"])
        del appt["_id"]
        vet = await db.users.find_one({"_id": ObjectId(appt["vet_id"])})
        appt["vet_name"] = vet["name"] if vet else "Unknown"
        appointments.append(appt)

    records = []
    async for rec in db.medical_records.find({"pet_id": pet_id}):
        rec["id"] = str(rec["_id"])
        del rec["_id"]
        records.append(rec)

    prescriptions = []
    async for pr in db.prescriptions.find({"pet_id": pet_id}):
        pr["id"] = str(pr["_id"])
        del pr["_id"]
        prescriptions.append(pr)

    bills = []
    async for b in db.bills.find({"pet_id": pet_id}):
        b["id"] = str(b["_id"])
        del b["_id"]
        bills.append(b)

    return {
        "pet": pet,
        "owner": owner_data,
        "appointments": appointments,
        "medical_records": records,
        "prescriptions": prescriptions,
        "bills": bills
    }

# --- Appointments & Double-Booking Prevention ---
@app.post("/api/appointments")
async def create_appointment(appt: AppointmentCreate, current_user: dict = Depends(require_role("receptionist"))):
    # Check overlapping appointment for vet
    overlap = await db.appointments.find_one({
        "vet_id": appt.vet_id,
        "appointment_date": appt.appointment_date,
        "time_slot": appt.time_slot,
        "status": {"$ne": "cancelled"}
    })
    if overlap:
        raise HTTPException(status_code=400, detail="Veterinarian is already booked for this date and time slot.")

    doc = appt.dict()
    doc["status"] = "scheduled"
    result = await db.appointments.insert_one(doc)
    return {"id": str(result.inserted_id), **doc}

@app.get("/api/appointments")
async def get_appointments(current_user: dict = Depends(get_current_user)):
    appointments = []
    cursor = db.appointments.find({})
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        pet = await db.pets.find_one({"_id": ObjectId(doc["pet_id"])})
        doc["pet_name"] = pet["name"] if pet else "Unknown"
        vet = await db.users.find_one({"_id": ObjectId(doc["vet_id"])})
        doc["vet_name"] = vet["name"] if vet else "Unknown"
        appointments.append(doc)
    return appointments

@app.put("/api/appointments/{appt_id}/cancel")
async def cancel_appointment(appt_id: str, current_user: dict = Depends(require_role("receptionist"))):
    res = await db.appointments.update_one(
        {"_id": ObjectId(appt_id)},
        {"$set": {"status": "cancelled"}}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment cancelled successfully"}

# --- Vets List ---
@app.get("/api/vets")
async def get_vets(current_user: dict = Depends(get_current_user)):
    vets = []
    cursor = db.users.find({"role": "veterinarian"})
    async for doc in cursor:
        vets.append({"id": str(doc["_id"]), "name": doc["name"], "email": doc["email"]})
    return vets

# --- Medical Records ---
@app.post("/api/medical-records")
async def create_medical_record(record: MedicalRecordCreate, current_user: dict = Depends(require_role("veterinarian"))):
    doc = record.dict()
    doc["vet_id"] = current_user["id"]
    result = await db.medical_records.insert_one(doc)
    return {"id": str(result.inserted_id), **doc}

# --- Prescriptions ---
@app.post("/api/prescriptions")
async def create_prescription(prescription: PrescriptionCreate, current_user: dict = Depends(require_role("veterinarian"))):
    doc = prescription.dict()
    doc["vet_id"] = current_user["id"]
    result = await db.prescriptions.insert_one(doc)
    return {"id": str(result.inserted_id), **doc}

# --- Billing ---
@app.post("/api/bills")
async def create_bill(bill: BillCreate, current_user: dict = Depends(require_role("receptionist"))):
    total = sum([item.amount for item in bill.items])
    total_with_tax = total * (1 + bill.tax / 100)
    doc = bill.dict()
    doc["subtotal"] = total
    doc["total"] = total_with_tax
    result = await db.bills.insert_one(doc)
    return {"id": str(result.inserted_id), **doc}





