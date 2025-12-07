# backend/app/config.py

# Configuration and environment variables

import os
import pyodbc
from urllib.parse import quote_plus
from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache

class Settings(BaseSettings):
    # Database
    DB_DRIVER: str = "ODBC Driver 17 for SQL Server"
    DB_SERVER: str = "173.249.11.82"
    DB_PORT: int = 1433
    DB_NAME: str = "ProjectGovDB"
    DB_USERNAME: str = "alpago"
    DB_PASSWORD: str = "Admin@alpago"
    
    # API Configuration
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "Project Governance"
    SECRET_KEY: str = "MyVerySecretKey123!@"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Pagination
    DEFAULT_PAGE_SIZE: int = 50
    MAX_PAGE_SIZE: int = 100
    
    # Debug
    DEBUG: bool = True
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # Database connection string for SQLAlchemy
    @property
    def DATABASE_URL(self) -> str:
        # URL-encode password and driver to handle special characters
        encoded_password = quote_plus(self.DB_PASSWORD)
        encoded_driver = quote_plus(self.DB_DRIVER)
        return f"mssql+pyodbc://{self.DB_USERNAME}:{encoded_password}@{self.DB_SERVER}:{self.DB_PORT}/{self.DB_NAME}?driver={encoded_driver}"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings():
    """Get cached settings instance"""
    return Settings()

settings = Settings()

# PyODBC Direct Connection Function
def get_db_connection():
    """
    Create and return a direct pyodbc database connection.
    This is used for raw SQL queries in routes that don't use SQLAlchemy ORM.
    """
    settings = get_settings()
    
    connection_string = (
        f"DRIVER={{{settings.DB_DRIVER}}};"
        f"SERVER={settings.DB_SERVER},{settings.DB_PORT};"
        f"DATABASE={settings.DB_NAME};"
        f"UID={settings.DB_USERNAME};"
        f"PWD={settings.DB_PASSWORD};"
        "TrustServerCertificate=yes;"
    )
    
    try:
        conn = pyodbc.connect(connection_string)
        return conn
    except pyodbc.Error as e:
        print(f"❌ Database connection error: {e}")
        raise Exception(f"Database connection failed: {str(e)}")
