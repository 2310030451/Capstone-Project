from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from bson import ObjectId

from .database import get_students_collection

app = FastAPI(
    title="Student Management API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


class Student(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str
    course: str
    age: int = Field(gt=0, lt=120)


def serialize_student(student):
    return {
        "id": str(student["_id"]),
        "name": student["name"],
        "email": student["email"],
        "course": student["course"],
        "age": student["age"]
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "Student Management API"}


@app.post("/api/students")
def create_student(student: Student):
    try:
        collection = get_students_collection()
        result = collection.insert_one(student.model_dump())

        saved = collection.find_one({"_id": result.inserted_id})
        return serialize_student(saved)

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Database operation failed: {str(exc)}"
        )


@app.get("/api/students")
def get_students():
    try:
        collection = get_students_collection()
        return [
            serialize_student(student)
            for student in collection.find()
        ]
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Database operation failed: {str(exc)}"
        )


@app.put("/api/students/{student_id}")
def update_student(student_id: str, student: Student):
    try:
        collection = get_students_collection()

        if not ObjectId.is_valid(student_id):
            raise HTTPException(400, "Invalid student ID")

        result = collection.update_one(
            {"_id": ObjectId(student_id)},
            {"$set": student.model_dump()}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Student not found")

        updated = collection.find_one(
            {"_id": ObjectId(student_id)}
        )

        return serialize_student(updated)

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Database operation failed: {str(exc)}"
        )


@app.delete("/api/students/{student_id}")
def delete_student(student_id: str):
    try:
        collection = get_students_collection()

        if not ObjectId.is_valid(student_id):
            raise HTTPException(400, "Invalid student ID")

        result = collection.delete_one(
            {"_id": ObjectId(student_id)}
        )

        if result.deleted_count == 0:
            raise HTTPException(404, "Student not found")

        return {"message": "Student deleted successfully"}

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Database operation failed: {str(exc)}"
        )
