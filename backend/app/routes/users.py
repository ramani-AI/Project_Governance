# backend/app/routes/users.py

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.core.db import get_db
from app.crud import user as crud_user
from app.schemas.user import UserCreate, UserResponse, UserListResponse
from app.routes.auth import get_current_user

router = APIRouter()

@router.get("/", response_model=UserListResponse)
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get list of users with pagination"""
    users = crud_user.list_users(db, skip=skip, limit=limit)
    total = crud_user.get_total_users(db)
    
    return {
        "items": users,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get a single user by ID"""
    user = crud_user.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.post("/", response_model=UserResponse, status_code=201)
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Create a new user"""
    # Check if email already exists
    existing = crud_user.get_user_by_email(db, user.Email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = crud_user.create_user(db, user)
    return db_user

@router.put("/{user_id}/activate", response_model=UserResponse)
def activate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Activate a user"""
    user = crud_user.activate_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.put("/{user_id}/password")
def change_user_password(
    user_id: int,
    new_password: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Change user password"""
    user = crud_user.change_password(db, user_id, new_password)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Password changed successfully"}
