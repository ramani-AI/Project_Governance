# backend/app/api/v1/projects.py

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List
from app.core.db import get_db
from app.crud import project as crud_project
from app.crud import assignment as crud_assignment
from app.schemas.project import (
    ProjectResponse,
    ProjectListResponse,
    ProjectCreate,
    ProjectUpdate,
    ProjectStatusUpdate
)

router = APIRouter()

# ⚠️ CRITICAL: Specific routes MUST come BEFORE parameterized routes!
# Order matters in FastAPI routing!

# ✅ 1. GET /with-assignments (MUST BE FIRST!)
@router.get("/with-assignments")
def list_projects_with_assignments(
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=300),
    db: Session = Depends(get_db)
):
    """Get projects WITH their resource assignments"""
    try:
        projects = crud_project.list_projects(db, skip=skip, limit=limit)
        total = crud_project.get_total_projects(db)
        
        # Enrich each project with assignments
        enriched_projects = []
        for project in projects:
            assignments = crud_assignment.get_assignments_by_project(db, project.ProjectID)
            
            # Calculate total allocation
            total_allocation = sum(a.AllocationPercent or 0 for a in assignments)
            
            # Convert project to dict and add assignment info
            project_dict = {
                "ProjectID": project.ProjectID,
                "ProjectName": project.ProjectName,
                "ProjectStatus": project.ProjectStatus,
                "Priority": project.Priority,
                "StartDate": project.StartDate,
                "EndDate": project.EndDate,
                "ProjectValue": project.ProjectValue,
                "ProjectCost": project.ProjectCost,
                "Notes": project.Notes,  # ✅ ADD THIS LINE
                "Assignments": assignments,
                "AssignmentCount": len(assignments),
                "TotalAllocation": total_allocation
            }
            enriched_projects.append(project_dict)
        
        return {
            "items": enriched_projects,
            "total": total,
            "skip": skip,
            "limit": limit
        }
    except Exception as e:
        print(f"❌ Error fetching projects with assignments: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching projects: {str(e)}"
        )

# ✅ 2. GET /statuses (MUST BE BEFORE /{project_id})
@router.get("/statuses")
def get_statuses(db: Session = Depends(get_db)):
    """Get all unique project statuses"""
    try:
        statuses = crud_project.get_unique_statuses(db)
        return statuses
    except Exception as e:
        print(f"❌ Error fetching statuses: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching statuses: {str(e)}"
        )

# ✅ 3. GET /status/{status_filter} (specific route)
@router.get("/status/{status_filter}")
def get_projects_by_status(
    status_filter: str,
    db: Session = Depends(get_db)
):
    """Get projects filtered by status"""
    try:
        projects = crud_project.list_projects_by_status(db, status_filter)
        return {
            "status": status_filter,
            "projects": projects,
            "count": len(projects)
        }
    except Exception as e:
        print(f"❌ Error fetching projects by status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching projects: {str(e)}"
        )

# ✅ 4. GET / - List all projects
@router.get("", response_model=ProjectListResponse)
def list_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get list of projects with pagination"""
    try:
        projects = crud_project.list_projects(db, skip=skip, limit=limit)
        total = crud_project.get_total_projects(db)
        return {
            "items": projects,
            "total": total,
            "skip": skip,
            "limit": limit
        }
    except Exception as e:
        print(f"❌ Error fetching projects: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching projects: {str(e)}"
        )

# ✅ 5. POST / - Create project
@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):
    """Create a new project"""
    try:
        existing = crud_project.get_project_by_id(db, project.ProjectID)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Project ID already exists"
            )
        
        return crud_project.create_project(
            db,
            ProjectID=project.ProjectID,
            ProjectName=project.ProjectName,
            ProjectStatus=project.ProjectStatus,
            Priority=project.Priority,
            StartDate=project.StartDate,
            EndDate=project.EndDate,
            ProjectValue=project.ProjectValue,
            ProjectCost=project.ProjectCost,
            Notes=project.Notes  # ✅ ADD THIS LINE
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error creating project: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating project: {str(e)}"
        )

# ✅ 6. GET /{project_id}/assignments (specific before generic)
@router.get("/{project_id}/assignments")
def get_project_assignments(
    project_id: str,
    db: Session = Depends(get_db)
):
    """Get all assignments for a specific project"""
    try:
        project = crud_project.get_project_by_id(db, project_id)
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found"
            )
        
        assignments = crud_assignment.get_assignments_by_project(db, project_id)
        total_allocation = sum(a.AllocationPercent or 0 for a in assignments)
        
        return {
            "ProjectID": project_id,
            "assignments": assignments,
            "totalAllocation": total_allocation,
            "count": len(assignments)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching assignments: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching assignments: {str(e)}"
        )

# ✅ 7. PATCH /{project_id}/status (for drag-and-drop)
@router.patch("/{project_id}/status", response_model=ProjectResponse)
def update_project_status(
    project_id: str,
    status_update: ProjectStatusUpdate,
    db: Session = Depends(get_db)
):
    """Update project status (for drag-and-drop)"""
    existing = crud_project.get_project_by_id(db, project_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    try:
        return crud_project.update_project(
            db,
            project_id,
            ProjectStatus=status_update.ProjectStatus
        )
    except Exception as e:
        print(f"❌ Error updating status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating status: {str(e)}"
        )

# ✅ 8. GET /{project_id} - Get single project (MUST BE LAST!)
@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: str,
    db: Session = Depends(get_db)
):
    """Get a single project by ID"""
    project = crud_project.get_project_by_id(db, project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    return project

# ✅ 9. PUT /{project_id} - Update project
@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    db: Session = Depends(get_db)
):
    """Update a project"""
    existing = crud_project.get_project_by_id(db, project_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    try:
        update_data = project_update.model_dump(exclude_unset=True)
        return crud_project.update_project(db, project_id, **update_data)
    except Exception as e:
        print(f"❌ Error updating project: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating project: {str(e)}"
        )

# ✅ 10. DELETE /{project_id} - Delete project
@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: str,
    db: Session = Depends(get_db)
):
    """Delete a project"""
    existing = crud_project.get_project_by_id(db, project_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    try:
        crud_project.delete_project(db, project_id)
        return None
    except Exception as e:
        print(f"❌ Error deleting project: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting project: {str(e)}"
        )
