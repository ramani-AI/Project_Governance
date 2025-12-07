# backend/app/routes/departments.py

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.crud import department as crud_department
from app.schemas.department import (
    DepartmentResponse,
    DepartmentListResponse,
    DepartmentCreate,
    DepartmentUpdate
)

router = APIRouter()

# ✅ Changed "/" to "" to avoid trailing slash
@router.get("", response_model=DepartmentListResponse)
def list_departments(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get list of departments with pagination"""
    try:
        departments = crud_department.list_departments(db, skip=skip, limit=limit)
        total = crud_department.get_total_departments(db)
        return {
            "items": departments,
            "total": total,
            "skip": skip,
            "limit": limit
        }
    except Exception as e:
        print(f"❌ Error fetching departments: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching departments: {str(e)}"
        )

@router.get("/{department_id}", response_model=DepartmentResponse)
def get_department(
    department_id: int,
    db: Session = Depends(get_db)
):
    """Get a single department by ID"""
    department = crud_department.get_department_by_id(db, department_id)
    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found"
        )
    return department

# ✅ Changed "/" to "" to avoid trailing slash
@router.post("", response_model=DepartmentResponse, status_code=status.HTTP_201_CREATED)
def create_department(
    department: DepartmentCreate,
    db: Session = Depends(get_db)
):
    """Create a new department"""
    try:
        return crud_department.create_department(db, department)
    except Exception as e:
        print(f"❌ Error creating department: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating department: {str(e)}"
        )

@router.put("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: int,
    department_update: DepartmentUpdate,
    db: Session = Depends(get_db)
):
    """Update a department"""
    existing = crud_department.get_department_by_id(db, department_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found"
        )

    try:
        update_data = department_update.model_dump(exclude_unset=True)
        return crud_department.update_department(db, department_id, **update_data)
    except Exception as e:
        print(f"❌ Error updating department: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating department: {str(e)}"
        )

@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(
    department_id: int,
    db: Session = Depends(get_db)
):
    """Delete a department"""
    existing = crud_department.get_department_by_id(db, department_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found"
        )

    try:
        crud_department.delete_department(db, department_id)
        return None
    except Exception as e:
        print(f"❌ Error deleting department: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting department: {str(e)}"
        )
