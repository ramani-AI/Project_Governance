# backend/app/models/assignment.py
# SQLAlchemy ORM models for ProjectAssignment

from sqlalchemy import Column, String, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from app.core.db import Base

class ProjectAssignment(Base):
    __tablename__ = "ProjectAssignments"
    
    AssignmentID = Column(String(10), primary_key=True, index=True)
    ProjectID = Column(String(20), ForeignKey("Projects.ProjectID"), nullable=True)
    ProjectName = Column(String(100), nullable=True)
    EmployeeID = Column(String(20), ForeignKey("Employees.EmployeeID"), nullable=False)
    Role = Column(String(50), nullable=True)
    AllocationPercent = Column(Numeric(5, 2), nullable=True)
    StartDate = Column(String(20), nullable=True)
    EndDate = Column(String(20), nullable=True)
    
    # Relationships
    project = relationship("Project", back_populates="assignments")
    employee = relationship("Employee", back_populates="assignments")
    
    class Config:
        from_attributes = True
