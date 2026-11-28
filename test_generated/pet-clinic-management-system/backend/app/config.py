from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    MONGO_URL: str = "mongodb://localhost:27017"
    DB_NAME: str = "pet_clinic_db"
    JWT_SECRET: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]

    BOOTSTRAP_RECEPTIONIST_EMAIL: str = "receptionist@petclinic.com"
    BOOTSTRAP_RECEPTIONIST_PASSWORD: str | None = None
    BOOTSTRAP_VET_EMAIL: str = "vet@petclinic.com"
    BOOTSTRAP_VET_PASSWORD: str | None = None


settings = Settings()
