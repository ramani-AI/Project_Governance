# backend/app/models/department.py
# SQLAlchemy ORM models for Department

from sqlalchemy import Column, String, Text, Date
from sqlalchemy.orm import relationship
from app.core.db import Base

class Department(Base):
    __tablename__ = "Departments"
    
    DepartmentID = Column(String(10), primary_key=True, index=True)
    DepartmentName = Column(String(100), nullable=False)
    Description = Column(Text, nullable=True)
    CreatedAt = Column(Date, nullable=True)
    UpdatedAt = Column(Date, nullable=True)
    
    # Relationships
    employees = relationship("Employee", back_populates="department")
    
    class Config:
        from_attributes = True
