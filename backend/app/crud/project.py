# backend/app/crud/project.py

from sqlalchemy.orm import Session
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate
from datetime import date
from decimal import Decimal

def get_project_by_id(db: Session, project_id: str) -> Project | None:
    """Get project by ID"""
    return db.query(Project).filter(Project.ProjectID == project_id).first()

def list_projects(db: Session, skip: int = 0, limit: int = 100) -> list[Project]:
    """List projects with pagination - ORDER BY required for MSSQL"""
    return db.query(Project).order_by(Project.ProjectID).offset(skip).limit(limit).all()

def get_total_projects(db: Session) -> int:
    """Get total number of projects"""
    return db.query(Project).count()

def create_project(db: Session, **kwargs) -> Project:
    """Create a new project"""
    db_project = Project(**kwargs)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

def update_project(db: Session, project_id: str, **kwargs) -> Project | None:
    """Update a project - FIXED to allow Notes updates"""
    project = get_project_by_id(db, project_id)
    if project:
        for key, value in kwargs.items():
            # ✅ FIXED: Allow Notes to be updated even with empty string or None
            if hasattr(project, key):
                # Special handling for Notes field - always update
                if key == 'Notes':
                    setattr(project, key, value)
                # For other fields, only update if not None
                elif value is not None:
                    setattr(project, key, value)
        db.commit()
        db.refresh(project)
    return project

def delete_project(db: Session, project_id: str) -> bool:
    """Delete a project"""
    project = get_project_by_id(db, project_id)
    if project:
        db.delete(project)
        db.commit()
        return True
    return False

def list_projects_by_status(db: Session, status: str) -> list[Project]:
    """List projects by status"""
    return db.query(Project).filter(Project.ProjectStatus == status).all()

def get_unique_statuses(db: Session) -> list[str]:
    """Get all unique project statuses"""
    statuses = db.query(Project.ProjectStatus).distinct().all()
    return [s[0] for s in statuses if s[0]]
