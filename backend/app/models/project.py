# backend/app/models/project.py

from sqlalchemy import Column, String, Date, Numeric, Text
from sqlalchemy.orm import relationship
from app.core.db import Base

class Project(Base):
    __tablename__ = "Projects"
    
    ProjectID = Column(String(20), primary_key=True, index=True)
    ProjectName = Column(String(255), nullable=False)
    ProjectStatus = Column(String(100), nullable=False)
    Priority = Column(String(50), nullable=False)
    StartDate = Column(Date, nullable=False)
    EndDate = Column(Date, nullable=True)
    ProjectValue = Column(Numeric(18, 2), nullable=True)
    ProjectCost = Column(Numeric(18, 2), nullable=True)
    Notes = Column(Text, nullable=True)  # ✅ Already correct
    
    # Relationships
    assignments = relationship("ProjectAssignment", back_populates="project")
    
    class Config:
        from_attributes = True
