# backend/app/schemas/assignment.py

from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date

class AssignmentBase(BaseModel):
    """Base schema for Assignment"""
    AssignmentID: str
    ProjectID: str
    ProjectName: str
    EmployeeID: int
    Role: Optional[str] = None
    AllocationPercent: Optional[float] = None
    StartDate: Optional[date] = None
    EndDate: Optional[date] = None

class AssignmentCreate(BaseModel):
    """Schema for creating an assignment"""
    AssignmentID: str
    ProjectID: str
    ProjectName: str
    EmployeeID: int
    Role: Optional[str] = None
    AllocationPercent: Optional[float] = None
    StartDate: Optional[date] = None
    EndDate: Optional[date] = None

class AssignmentUpdate(BaseModel):
    """Schema for updating an assignment"""
    ProjectID: Optional[str] = None
    ProjectName: Optional[str] = None
    EmployeeID: Optional[int] = None
    Role: Optional[str] = None
    AllocationPercent: Optional[float] = None
    StartDate: Optional[date] = None
    EndDate: Optional[date] = None

class AssignmentResponse(AssignmentBase):
    """Schema for assignment response"""
    model_config = ConfigDict(from_attributes=True)

class AssignmentListResponse(BaseModel):
    """Schema for paginated assignment list"""
    items: list[AssignmentResponse]
    total: int
    skip: int
    limit: int
