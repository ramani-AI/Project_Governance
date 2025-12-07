# backend/app/models/__init__.py

from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.models.project import Project
from app.models.assignment import ProjectAssignment

__all__ = [
    "User",
    "Employee", 
    "Department",
    "Project",
    "ProjectAssignment"
]
