# backend/app/schemas/department.py

from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class DepartmentBase(BaseModel):
    DepartmentName: str
    Description: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    DepartmentID: str  # ✅ Changed from int to str

class DepartmentUpdate(BaseModel):
    DepartmentName: Optional[str] = None
    Description: Optional[str] = None

class DepartmentResponse(DepartmentBase):
    DepartmentID: str  # ✅ Changed from int to str
    CreatedAt: datetime
    UpdatedAt: datetime
    
    model_config = ConfigDict(from_attributes=True)

class DepartmentListResponse(BaseModel):
    items: list[DepartmentResponse]
    total: int
    skip: int
    limit: int
