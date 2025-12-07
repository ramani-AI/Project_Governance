# backend/app/crud/employee.py

from sqlalchemy.orm import Session
from datetime import datetime
from app.models.employee import Employee

def get_employee_by_id(db: Session, employee_id: int):
    return db.query(Employee).filter(Employee.EmployeeID == employee_id).first()

def get_employee_by_email(db: Session, email: str):
    return db.query(Employee).filter(Employee.Email == email).first()

def create_employee(db: Session, employee_id: int, name: str, designation: str, 
                    department_id: str = None, l2_manager_id: int = None, 
                    email: str = None, status: str = "Active"):
    current_time = datetime.utcnow()
    db_employee = Employee(
        EmployeeID=employee_id,
        Name=name,
        Designation=designation,
        DepartmentID=department_id,
        L2ManagerID=l2_manager_id,
        Email=email,
        Status=status,
        CreatedAt=current_time,
        UpdatedAt=current_time  # Add this
    )
    
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

def update_employee(db: Session, employee_id: int, **kwargs):
    employee = get_employee_by_id(db, employee_id)
    if employee:
        for key, value in kwargs.items():
            if hasattr(employee, key) and value is not None and key != 'EmployeeID':
                setattr(employee, key, value)
        
        # Explicitly set UpdatedAt
        employee.UpdatedAt = datetime.utcnow()
        
        db.commit()
        db.refresh(employee)
    return employee

def delete_employee(db: Session, employee_id: int):
    employee = get_employee_by_id(db, employee_id)
    if employee:
        db.delete(employee)
        db.commit()
    return employee

def list_employees(db: Session, skip: int = 0, limit: int = 100) -> list[Employee]:
    """List employees with pagination - ORDER BY required for MSSQL"""
    from sqlalchemy import asc
    return db.query(Employee).order_by(asc(Employee.EmployeeID)).offset(skip).limit(limit).all()

def get_total_employees(db: Session):
    return db.query(Employee).count()

def list_employees_by_department(db: Session, dept_id: str):
    return db.query(Employee).filter(Employee.DepartmentID == dept_id).all()
