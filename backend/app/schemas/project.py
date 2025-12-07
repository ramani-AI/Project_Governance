# backend/app/schemas/project.py

from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date, datetime
from decimal import Decimal

class ProjectBase(BaseModel):
    ProjectName: str
    ProjectStatus: str
    Priority: str
    StartDate: Optional[date] = None
    EndDate: Optional[date] = None
    ProjectValue: Optional[Decimal] = None
    ProjectCost: Optional[Decimal] = None
    Notes: Optional[str] = None  # ✅ Already correct

class ProjectCreate(ProjectBase):
    ProjectID: str

class ProjectUpdate(BaseModel):
    ProjectName: Optional[str] = None
    ProjectStatus: Optional[str] = None
    Priority: Optional[str] = None
    StartDate: Optional[date] = None
    EndDate: Optional[date] = None
    ProjectValue: Optional[Decimal] = None
    ProjectCost: Optional[Decimal] = None
    Notes: Optional[str] = None  # ✅ Already correct

class ProjectResponse(ProjectBase):
    ProjectID: str
    CreatedAt: Optional[datetime] = None
    UpdatedAt: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

class ProjectListResponse(BaseModel):
    items: list[ProjectResponse]
    total: int
    skip: int
    limit: int

class ProjectStatusUpdate(BaseModel):
    """For status updates via drag-and-drop"""
    ProjectStatus: str

class StatusCreate(BaseModel):
    """For adding new project statuses"""
    status: str
