# backend/app/models/employee.py

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.db import Base

class Employee(Base):
    __tablename__ = "Employees"
    __table_args__ = {'implicit_returning': False}
    
    EmployeeID = Column(Integer, primary_key=True, autoincrement=False)
    Name = Column(String(500), nullable=False)
    Designation = Column(String(150), nullable=False)
    DepartmentID = Column(String(20), ForeignKey("Departments.DepartmentID"), nullable=True)
    L2ManagerID = Column(Integer, ForeignKey("Employees.EmployeeID"), nullable=True)
    Email = Column(String(100), nullable=True, unique=True, index=True)
    Status = Column(String(30), nullable=False, default='Active')
    CreatedAt = Column(DateTime, nullable=False, default=datetime.utcnow)
    UpdatedAt = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)  # Add this
    
    # Relationships
    department = relationship("Department", back_populates="employees")
    manager = relationship("Employee", remote_side=[EmployeeID], backref="subordinates")
    user = relationship("User", back_populates="employee", uselist=False)
    assignments = relationship("ProjectAssignment", back_populates="employee")
    
    class Config:
        from_attributes = True
