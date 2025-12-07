# backend/app/routes/employees.py

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeListResponse
from app.crud import employee as crud_employee

router = APIRouter(prefix="/api/v1/employees", tags=["Employees"])

@router.post("", response_model=EmployeeResponse)
async def create_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    """Create new employee"""
    # Check if EmployeeID already exists
    existing_id = crud_employee.get_employee_by_id(db, employee.EmployeeID)
    if existing_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=f"Employee ID {employee.EmployeeID} already exists"
        )
    
    # Check if Email already exists
    if employee.Email:
        existing_email = crud_employee.get_employee_by_email(db, employee.Email)
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Email already exists"
            )
    
    return EmployeeResponse.from_orm(crud_employee.create_employee(
        db,
        employee_id=employee.EmployeeID,  # Now passing the ID
        name=employee.Name,
        designation=employee.Designation,
        department_id=employee.DepartmentID,
        l2_manager_id=employee.L2ManagerID,
        email=employee.Email,
        status=employee.Status
    ))

@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(employee_id: int, db: Session = Depends(get_db)):
    """Get employee by ID"""
    employee = crud_employee.get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Employee not found"
        )
    return EmployeeResponse.from_orm(employee)

@router.get("", response_model=EmployeeListResponse)
async def list_employees(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(1000, ge=1, le=10000, description="Maximum number of records to return"),
    db: Session = Depends(get_db)
):
    """List all employees with pagination"""
    employees = crud_employee.list_employees(db, skip, limit)
    total = crud_employee.get_total_employees(db)
    
    return {
        "items": [EmployeeResponse.from_orm(e) for e in employees],
        "total": total,
        "page": skip // limit + 1 if limit > 0 else 1,
        "page_size": limit
    }

@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(
    employee_id: int, 
    employee: EmployeeUpdate, 
    db: Session = Depends(get_db)
):
    """Update employee"""
    db_employee = crud_employee.get_employee_by_id(db, employee_id)
    if not db_employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Employee not found"
        )
    
    update_data = employee.dict(exclude_unset=True)
    updated = crud_employee.update_employee(db, employee_id, **update_data)
    return EmployeeResponse.from_orm(updated)

@router.delete("/{employee_id}")
async def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    """Delete employee"""
    employee = crud_employee.get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Employee not found"
        )
    
    crud_employee.delete_employee(db, employee_id)
    return {"message": "Employee deleted successfully"}

@router.get("/department/{dept_id}", response_model=list[EmployeeResponse])
async def get_employees_by_department(dept_id: str, db: Session = Depends(get_db)):
    """Get employees by department"""
    employees = crud_employee.list_employees_by_department(db, dept_id)
    return [EmployeeResponse.from_orm(e) for e in employees]
