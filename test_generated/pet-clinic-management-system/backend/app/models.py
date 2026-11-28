from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str

class OwnerCreate(BaseModel):
    name: str
    phone: str
    email: EmailStr
    address: str

class PetCreate(BaseModel):
    owner_id: str
    name: str
    species: str
    breed: Optional[str] = None
    age: int
    gender: str
    weight: float

class AppointmentCreate(BaseModel):
    pet_id: str
    vet_id: str
    appointment_date: str # YYYY-MM-DD
    time_slot: str # e.g. "09:00"
    reason: str

class MedicalRecordCreate(BaseModel):
    pet_id: str
    appointment_id: Optional[str] = None
    diagnosis: str
    notes: str
    temperature: Optional[float] = None
    heart_rate: Optional[int] = None

class PrescriptionItem(BaseModel):
    medication: str
    dosage: str
    duration: str

class PrescriptionCreate(BaseModel):
    pet_id: str
    medical_record_id: Optional[str] = None
    items: List[PrescriptionItem]

class BillItem(BaseModel):
    description: str
    amount: float

class BillCreate(BaseModel):
    pet_id: str
    appointment_id: Optional[str] = None
    items: List[BillItem]
    tax: float = 0.0
