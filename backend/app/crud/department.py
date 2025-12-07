# backend/app/crud/department.py

# CRUD operations for Department

from sqlalchemy.orm import Session
from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentUpdate

def get_department_by_id(db: Session, department_id: int) -> Department | None:
    """Get department by ID"""
    return db.query(Department).filter(Department.DepartmentID == department_id).first()

def list_departments(db: Session, skip: int = 0, limit: int = 100) -> list[Department]:
    """List departments with pagination - ORDER BY required for MSSQL"""
    return db.query(Department).order_by(Department.DepartmentID).offset(skip).limit(limit).all()

def get_total_departments(db: Session) -> int:
    """Get total number of departments"""
    return db.query(Department).count()

def create_department(db: Session, department: DepartmentCreate) -> Department:
    """Create a new department"""
    db_department = Department(
        DepartmentName=department.DepartmentName,
        Description=department.Description
    )
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department

def update_department(db: Session, department_id: int, **kwargs) -> Department | None:
    """Update a department"""
    department = get_department_by_id(db, department_id)
    if department:
        for key, value in kwargs.items():
            if value is not None and hasattr(department, key):
                setattr(department, key, value)
        db.commit()
        db.refresh(department)
    return department

def delete_department(db: Session, department_id: int) -> bool:
    """Delete a department"""
    department = get_department_by_id(db, department_id)
    if department:
        db.delete(department)
        db.commit()
        return True
    return False

def list_departments(db: Session, skip: int = 0, limit: int = 50):
    """List departments with pagination - ORDER BY required for MSSQL"""
    return db.query(Department).order_by(Department.DepartmentID).offset(skip).limit(limit).all()

def get_total_departments(db: Session):
    return db.query(Department).count()
