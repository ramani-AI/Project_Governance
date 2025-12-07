# backend/app/models/user.py
# SQLAlchemy ORM models for User

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.db import Base

class User(Base):
    __tablename__ = "Users"
    
    UserID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    EmployeeID = Column(Integer, ForeignKey("Employees.EmployeeID"), nullable=False)
    Name = Column(String(500), nullable=False)
    Email = Column(String(100), nullable=False, unique=True, index=True)
    Password = Column(String(255), nullable=False, default="alpago123")
    Status = Column(String(20), nullable=False, default="Inactive")
    CreatedAt = Column(DateTime, nullable=False, default=datetime.utcnow)
    
    # Relationship
    employee = relationship("Employee", back_populates="user")
    
    class Config:
        from_attributes = True
