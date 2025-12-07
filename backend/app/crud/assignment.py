# backend/app/crud/assignment.py

# CRUD operations for ProjectAssignment

from sqlalchemy.orm import Session
from app.models.assignment import ProjectAssignment

def get_assignment_by_id(db: Session, assignment_id: str):
    return db.query(ProjectAssignment).filter(ProjectAssignment.AssignmentID == assignment_id).first()

def create_assignment(db: Session, assignment_id: str, project_id: str, project_name: str,
                     employee_id: int, role: str = None, allocation: float = None,
                     start_date: str = None, end_date: str = None):
    db_assignment = ProjectAssignment(
        AssignmentID=assignment_id,
        ProjectID=project_id,
        ProjectName=project_name,
        EmployeeID=employee_id,
        Role=role,
        AllocationPercent=allocation,
        StartDate=start_date,
        EndDate=end_date
    )
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    return db_assignment

def update_assignment(db: Session, assignment_id: str, **kwargs):
    assignment = get_assignment_by_id(db, assignment_id)
    if assignment:
        for key, value in kwargs.items():
            if hasattr(assignment, key) and value is not None:
                setattr(assignment, key, value)
        db.commit()
        db.refresh(assignment)
    return assignment

def delete_assignment(db: Session, assignment_id: str):
    assignment = get_assignment_by_id(db, assignment_id)
    if assignment:
        db.delete(assignment)
        db.commit()
    return assignment

def list_assignments(db: Session, skip: int = 0, limit: int = 50):
    """List assignments with pagination - ORDER BY required for MSSQL"""
    return db.query(ProjectAssignment).order_by(ProjectAssignment.AssignmentID).offset(skip).limit(limit).all()

def get_total_assignments(db: Session):
    return db.query(ProjectAssignment).count()

def list_assignments_by_employee(db: Session, employee_id: int):
    return db.query(ProjectAssignment).filter(ProjectAssignment.EmployeeID == employee_id).all()

def list_assignments_by_project(db: Session, project_id: str):
    return db.query(ProjectAssignment).filter(ProjectAssignment.ProjectID == project_id).all()
def get_assignments_by_project(db: Session, project_id: str):
    """Get all assignments for a project"""
    from app.models.assignment import ProjectAssignment
    return db.query(ProjectAssignment).filter(
        ProjectAssignment.ProjectID == project_id
    ).all()