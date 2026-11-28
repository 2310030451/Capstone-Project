from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from passlib.context import CryptContext

client = AsyncIOMotorClient(settings.MONGO_URL)
db = client[settings.DB_NAME]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


async def seed_db():
    users_col = db.users

    accounts = [
        {
            "email": settings.BOOTSTRAP_RECEPTIONIST_EMAIL,
            "name": "Alice Receptionist",
            "password": settings.BOOTSTRAP_RECEPTIONIST_PASSWORD,
            "role": "receptionist"
        },
        {
            "email": settings.BOOTSTRAP_VET_EMAIL,
            "name": "Dr. Bob Veterinarian",
            "password": settings.BOOTSTRAP_VET_PASSWORD,
            "role": "veterinarian"
        }
    ]

    for account in accounts:
        password = account.pop("password")

        if not password:
            continue

        if len(password) < 16:
            raise RuntimeError(
                "Bootstrap account passwords must contain at least 16 characters."
            )

        existing = await users_col.find_one({"email": account["email"]})

        if not existing:
            account["password"] = hash_password(password)
            await users_col.insert_one(account)
