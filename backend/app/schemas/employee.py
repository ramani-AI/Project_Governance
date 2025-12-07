# backend/app/schemas/employee.py

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class EmployeeBase(BaseModel):
    EmployeeID: int
    Name: str
    Designation: str
    DepartmentID: Optional[str] = None
    L2ManagerID: Optional[int] = None
    Email: Optional[EmailStr] = None
    Status: str = "Active"

class EmployeeCreate(EmployeeBase):
    pass

class EmployeeUpdate(BaseModel):
    Name: Optional[str] = None
    Designation: Optional[str] = None
    DepartmentID: Optional[str] = None
    L2ManagerID: Optional[int] = None
    Email: Optional[EmailStr] = None
    Status: Optional[str] = None

class EmployeeResponse(EmployeeBase):
    CreatedAt: Optional[datetime] = None
    UpdatedAt: Optional[datetime] = None  # Add this
    
    class Config:
        from_attributes = True

class EmployeeListResponse(BaseModel):
    items: list[EmployeeResponse]
    total: int
    page: int
    page_size: int
