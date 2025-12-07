# backend/app/schemas/user.py
# Pydantic schemas for User validation

from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    """Base schema for User"""
    EmployeeID: int
    Name: str
    Email: EmailStr
    Status: str

class UserCreate(BaseModel):
    """Schema for creating a user"""
    EmployeeID: int
    Name: str
    Email: EmailStr
    Password: str

class UserLogin(BaseModel):
    Email: EmailStr
    Password: str

class UserChangePassword(BaseModel):
    OldPassword: str
    NewPassword: str

class UserForgotPassword(BaseModel):
    Email: EmailStr

class UserResetPassword(BaseModel):
    Token: str
    NewPassword: str

class UserUpdate(BaseModel):
    """Schema for updating a user"""
    Name: Optional[str] = None
    Email: Optional[EmailStr] = None
    Status: Optional[str] = None

class UserResponse(UserBase):
    """Schema for user response (without password)"""
    UserID: int
    CreatedAt: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

class UserListResponse(BaseModel):
    """Schema for paginated user list"""
    items: list[UserResponse]
    total: int
    skip: int
    limit: int
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    AccessToken: str
    TokenType: str = "bearer"
    User: UserResponse
