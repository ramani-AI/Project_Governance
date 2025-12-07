# backend/app/core/db.py

# SQL Server database connection using SQLAlchemy and PyODBC

import pyodbc
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import NullPool
from app.config import settings, get_settings

# Create SQLAlchemy engine with ODBC driver
engine = create_engine(
    settings.DATABASE_URL,
    poolclass=NullPool,
    echo=settings.DEBUG
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """
    Dependency for SQLAlchemy database sessions.
    Use this for ORM-based operations.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_db_connection():
    """
    Create and return a direct pyodbc database connection.
    This is used for raw SQL queries in routes that don't use SQLAlchemy ORM.
    
    Usage:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM table")
        results = cursor.fetchall()
        conn.close()
    """
    app_settings = get_settings()
    
    connection_string = (
        f"DRIVER={{{app_settings.DB_DRIVER}}};"
        f"SERVER={app_settings.DB_SERVER},{app_settings.DB_PORT};"
        f"DATABASE={app_settings.DB_NAME};"
        f"UID={app_settings.DB_USERNAME};"
        f"PWD={app_settings.DB_PASSWORD};"
        "TrustServerCertificate=yes;"
    )
    
    try:
        conn = pyodbc.connect(connection_string)
        return conn
    except pyodbc.Error as e:
        print(f"❌ Database connection error: {e}")
        raise Exception(f"Database connection failed: {str(e)}")

# Test database connection on module import
def test_connection():
    """Test database connection"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT @@VERSION")
        version = cursor.fetchone()[0]
        conn.close()
        print(f"✅ Database connected successfully!")
        print(f"   SQL Server Version: {version[:50]}...")
        return True
    except Exception as e:
        print(f"❌ Database connection test failed: {e}")
        return False

# Uncomment to test connection on startup
# test_connection()
