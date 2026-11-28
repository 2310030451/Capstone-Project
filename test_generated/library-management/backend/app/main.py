from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field, field_validator
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
from typing import Optional, List
import os
import re

app = FastAPI(title="Library Management Portal")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = MongoClient(MONGO_URI)
db = client["library_management_portal"]

SECRET_KEY = "supersecretkeyforlibrarymanagementportal"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Helper to convert ObjectId to string
def serialize_id(doc):
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc

# Initialize default librarian if not exists
if db.users.count_documents({"username": "librarian1"}) == 0:
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    db.users.insert_one({
        "username": "librarian1",
        "hashed_password": pwd_context.hash("password123"),
        "role": "librarian"
    })

class Token(BaseModel):
    access_token: str
    token_type: str

class BookCreate(BaseModel):
    title: str = Field(..., min_length=1)
    author: str = Field(..., min_length=1)
    isbn: str
    total_copies: int = Field(..., gt=0)

    @field_validator('isbn')
    @classmethod
    def validate_isbn(cls, v: str) -> str:
        # Simple ISBN formatting and uniqueness check structure
        clean_isbn = v.replace("-", "").replace(" ", "")
        if not (len(clean_isbn) == 10 or len(clean_isbn) == 13):
            raise ValueError("ISBN must be a valid 10 or 13 digit number")
        return v

class BookResponse(BookCreate):
    id: str
    available_copies: int

class MemberCreate(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    phone: str = Field(..., min_length=5)

class MemberResponse(MemberCreate):
    id: str

class IssueRequest(BaseModel):
    book_id: str
    member_id: str

class TransactionResponse(BaseModel):
    id: str
    book_id: str
    member_id: str
    issue_date: datetime
    due_date: datetime
    return_date: Optional[datetime] = None
    status: str

def get_current_librarian(token: str = Depends(oauth2_scheme)):
    from jose import JWTError, jwt
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    user = db.users.find_one({"username": username})
    if user is None or user.get("role") != "librarian":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Librarian privileges required")
    return user

@app.post("/api/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    user = db.users.find_one({"username": form_data.username})
    if not user or not pwd_context.verify(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    from jose import jwt
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    expire = datetime.utcnow() + access_token_expires
    to_encode = {"sub": user["username"], "exp": expire}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}

@app.post("/api/books", response_model=BookResponse)
def add_book(book: BookCreate, current_user: dict = Depends(get_current_librarian)):
    existing = db.books.find_one({"isbn": book.isbn})
    if existing:
        raise HTTPException(status_code=400, detail="Book with this ISBN already exists")
    
    book_dict = book.model_dump()
    book_dict["available_copies"] = book_dict["total_copies"]
    result = db.books.insert_one(book_dict)
    created_book = db.books.find_one({"_id": result.inserted_id})
    return serialize_id(created_book)

@app.get("/api/books", response_model=List[BookResponse])
def get_books(current_user: dict = Depends(get_current_librarian)):
    books = list(db.books.find())
    return [serialize_id(b) for b in books]

@app.get("/api/books/search", response_model=List[BookResponse])
def search_books(query: str = Query(...), current_user: dict = Depends(get_current_librarian)):
    regex = re.compile(query, re.IGNORECASE)
    books = list(db.books.find({
        "$or": [
            {"title": regex},
            {"author": regex},
            {"isbn": regex}
        ]
    }))
    return [serialize_id(b) for b in books]

@app.post("/api/members", response_model=MemberResponse)
def register_member(member: MemberCreate, current_user: dict = Depends(get_current_librarian)):
    existing = db.members.find_one({"email": member.email})
    if existing:
        raise HTTPException(status_code=400, detail="Member with this email already registered")
    
    member_dict = member.model_dump()
    result = db.members.insert_one(member_dict)
    created_member = db.members.find_one({"_id": result.inserted_id})
    return serialize_id(created_member)

@app.get("/api/members", response_model=List[MemberResponse])
def get_members(current_user: dict = Depends(get_current_librarian)):
    members = list(db.members.find())
    return [serialize_id(m) for m in members]

@app.post("/api/transactions/issue", response_model=TransactionResponse)
def issue_book(issue: IssueRequest, current_user: dict = Depends(get_current_librarian)):
    try:
        book_oid = ObjectId(issue.book_id)
        member_oid = ObjectId(issue.member_id)
    :
    except:
        raise HTTPException(status_code=400, detail="Invalid book or member ID format")

    book = db.books.find_one({"_id": book_oid})
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    if book.get("available_copies", 0) <= 0:
        raise HTTPException(status_code=400, detail="Zero available copies for this book")

    member = db.members.find_one({"_id": member_oid})
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    # Decrement available copies
    db.books.update_one({"_id": book_oid}, {"$inc": {"available_copies": -1}})

    issue_date = datetime.utcnow()
    due_date = issue_date + timedelta(days=14) # 14 days borrowing period

    tx = {
        "book_id": issue.book_id,
        "member_id": issue.member_id,
        "issue_date": issue_date,
        "due_date": due_date,
        "return_date": None,
        "status": "issued"
    }
    result = db.transactions.insert_one(tx)
    created_tx = db.transactions.find_one({"_id": result.inserted_id})
    return serialize_id(created_tx)

@app.post("/api/transactions/return/{transaction_id}", response_model=TransactionResponse)
def return_book(transaction_id: str, current_user: dict = Depends(get_current_librarian)):
    try:
        tx_oid = ObjectId(transaction_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid transaction ID format")

    tx = db.transactions.find_one({"_id": tx_oid})
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    if tx["status"] == "returned":
        raise HTTPException(status_code=400, detail="Book already returned")

    # Update transaction
    return_date = datetime.utcnow()
    db.transactions.update_one(
        {"_id": tx_oid},
        {"$set": {"status": "returned", "return_date": return_date}}
    )

    # Increment available copies
    db.books.update_one({"_id": ObjectId(tx["book_id"])}, {"$inc": {"available_copies": 1}})

    updated_tx = db.transactions.find_one({"_id": tx_oid})
    return serialize_id(updated_tx)

@app.get("/api/transactions", response_model=List[TransactionResponse])
def get_transactions(current_user: dict = Depends(get_current_librarian)):
    txs = list(db.transactions.find())
    return [serialize_id(tx) for tx in txs]

@app.get("/api/transactions/overdue", response_model=List[TransactionResponse])
def get_overdue_transactions(current_user: dict = Depends(get_current_librarian)):
    now = datetime.utcnow()
    overdues = list(db.transactions.find({
        "status": "issued",
        "due_date": {"$lt": now}
    }))
    return [serialize_id(tx) for tx in overdues]
