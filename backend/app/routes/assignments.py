# backend/app/routes/assignments.py

from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime, date
import pyodbc
from app.core.db import get_db_connection

router = APIRouter()

# ===== Pydantic Models =====

class AssignmentBase(BaseModel):
    ProjectID: str
    ProjectName: Optional[str] = None
    EmployeeID: Optional[int] = None
    Role: Optional[str] = None
    AllocationPercent: float
    StartDate: Optional[str] = None
    EndDate: Optional[str] = None

class AssignmentCreate(AssignmentBase):
    pass


class AssignmentUpdate(BaseModel):
    Role: Optional[str] = None
    AllocationPercent: Optional[float] = None
    StartDate: Optional[str] = None
    EndDate: Optional[str] = None

class AssignmentResponse(BaseModel):
    AssignmentID: str
    ProjectID: str
    ProjectName: Optional[str] = None
    EmployeeID: Optional[int] = None
    EmployeeName: Optional[str] = None
    EmployeeDesignation: Optional[str] = None
    Role: Optional[str] = None
    AllocationPercent: float
    StartDate: Optional[str] = None
    EndDate: Optional[str] = None
    CreatedAt: Optional[str] = None
    UpdatedAt: Optional[str] = None

class OpenAssignmentResponse(BaseModel):
    AssignmentID: str
    ProjectID: str
    ProjectName: str
    Role: str
    AllocationPercent: float
    StartDate: Optional[str] = None
    EndDate: Optional[str] = None
    CreatedAt: Optional[str] = None
    UpdatedAt: Optional[str] = None

    class Config:
        from_attributes = True

# ===== Helper Functions =====

def date_to_str(value):
    """Convert date/datetime to ISO format string, or return as-is if already string/None"""
    if value is None:
        return None
    if isinstance(value, str):
        return value
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return str(value)

# ===== ROUTES =====

@router.get("/open-positions", response_model=List[OpenAssignmentResponse])
async def get_open_positions(
    skip: int = Query(0, ge=0),
    limit: int = Query(1000, ge=1, le=10000)
):
    """
    ✅ Get all project assignments where EmployeeID is NULL (unfilled positions)
    Includes join with Projects table to get ProjectName
    """
    try:
        print(f"🔍 Fetching open positions with skip={skip}, limit={limit}")
       
        conn = get_db_connection()
        cursor = conn.cursor()
       
        query = """
        SELECT
            pa.AssignmentID,
            pa.ProjectID,
            p.ProjectName,
            pa.Role,
            pa.AllocationPercent,
            pa.StartDate,
            pa.EndDate,
            pa.CreatedAt,
            pa.UpdatedAt
        FROM [ProjectGovDB].[dbo].[ProjectAssignments] pa
        INNER JOIN [ProjectGovDB].[dbo].[Projects] p ON pa.ProjectID = p.ProjectID
        WHERE pa.EmployeeID IS NULL
        ORDER BY pa.StartDate
        OFFSET ? ROWS
        FETCH NEXT ? ROWS ONLY
        """
       
        cursor.execute(query, (skip, limit))
        rows = cursor.fetchall()
       
        print(f"✅ Found {len(rows)} open positions in database")
       
        # Convert to list of dictionaries
        results = []
        for row in rows:
            results.append({
                "AssignmentID": row.AssignmentID,
                "ProjectID": row.ProjectID,
                "ProjectName": row.ProjectName,
                "Role": row.Role,
                "AllocationPercent": float(row.AllocationPercent) if row.AllocationPercent else 0.0,
                "StartDate": date_to_str(row.StartDate),
                "EndDate": date_to_str(row.EndDate),
                "CreatedAt": date_to_str(row.CreatedAt),
                "UpdatedAt": date_to_str(row.UpdatedAt)
            })
       
        conn.close()
        print(f"📊 Returning {len(results)} open positions to frontend")
        return results
       
    except Exception as e:
        print(f"❌ Error in get_open_positions: {str(e)}")
        print(f"❌ Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch open positions: {str(e)}"
        )


@router.get("/test-connection")
async def test_connection():
    """Test database connection and count open positions"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM [ProjectGovDB].[dbo].[ProjectAssignments] WHERE EmployeeID IS NULL")
        count = cursor.fetchone()[0]
        conn.close()
        return {
            "status": "success",
            "message": f"Found {count} open positions in database",
            "count": count
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


@router.get("/project/{project_id}")
async def get_assignments_by_project(project_id: str):
    """Get all assignments for a specific project with employee details"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
        SELECT 
            a.AssignmentID,
            a.ProjectID,
            a.ProjectName,
            a.EmployeeID,
            e.Name as EmployeeName,
            e.Designation as EmployeeDesignation,
            a.Role,
            a.AllocationPercent,
            a.StartDate,
            a.EndDate,
            a.CreatedAt,
            a.UpdatedAt
        FROM [ProjectGovDB].[dbo].[ProjectAssignments] a
        LEFT JOIN [ProjectGovDB].[dbo].[Employees] e ON a.EmployeeID = e.EmployeeID
        WHERE a.ProjectID = ?
        ORDER BY a.CreatedAt DESC
        """
        
        cursor.execute(query, (project_id,))
        rows = cursor.fetchall()
        
        assignments = []
        for row in rows:
            assignments.append({
                "AssignmentID": row.AssignmentID,
                "ProjectID": row.ProjectID,
                "ProjectName": row.ProjectName,
                "EmployeeID": row.EmployeeID,
                "EmployeeName": row.EmployeeName,
                "EmployeeDesignation": row.EmployeeDesignation,
                "Role": row.Role,
                "AllocationPercent": float(row.AllocationPercent) if row.AllocationPercent else 0.0,
                "StartDate": date_to_str(row.StartDate),
                "EndDate": date_to_str(row.EndDate),
                "CreatedAt": date_to_str(row.CreatedAt),
                "UpdatedAt": date_to_str(row.UpdatedAt)
            })
        
        conn.close()
        print(f"✅ Found {len(assignments)} assignments for project {project_id}")
        return assignments
        
    except Exception as e:
        print(f"❌ Error fetching assignments for project {project_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/employee/{employee_id}")
async def get_assignments_by_employee(employee_id: int):
    """Get all assignments for a specific employee"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
        SELECT 
            a.AssignmentID,
            a.ProjectID,
            a.ProjectName,
            a.EmployeeID,
            a.Role,
            a.AllocationPercent,
            a.StartDate,
            a.EndDate,
            a.CreatedAt,
            a.UpdatedAt
        FROM [ProjectGovDB].[dbo].[ProjectAssignments] a
        WHERE a.EmployeeID = ?
        ORDER BY a.CreatedAt DESC
        """
        
        cursor.execute(query, (employee_id,))
        rows = cursor.fetchall()
        
        assignments = []
        for row in rows:
            assignments.append({
                "AssignmentID": row.AssignmentID,
                "ProjectID": row.ProjectID,
                "ProjectName": row.ProjectName,
                "EmployeeID": row.EmployeeID,
                "Role": row.Role,
                "AllocationPercent": float(row.AllocationPercent) if row.AllocationPercent else 0.0,
                "StartDate": date_to_str(row.StartDate),
                "EndDate": date_to_str(row.EndDate),
                "CreatedAt": date_to_str(row.CreatedAt),
                "UpdatedAt": date_to_str(row.UpdatedAt)
            })
        
        conn.close()
        return assignments
        
    except Exception as e:
        print(f"❌ Error fetching assignments for employee {employee_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/employee/{employee_id}/total-allocation")
async def get_employee_total_allocation(employee_id: int):
    """Get total allocation percentage for an employee across all projects"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
        SELECT COALESCE(SUM(AllocationPercent), 0) as TotalAllocation
        FROM [ProjectGovDB].[dbo].[ProjectAssignments]
        WHERE EmployeeID = ?
        """
        
        cursor.execute(query, (employee_id,))
        row = cursor.fetchone()
        total_allocation = float(row.TotalAllocation) if row else 0.0
        
        conn.close()
        
        return {
            "EmployeeID": employee_id,
            "TotalAllocation": total_allocation,
            "AvailableCapacity": 100.0 - total_allocation
        }
        
    except Exception as e:
        print(f"❌ Error fetching employee allocation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# NOTE: Changed route from @router.get("/") to @router.get("") to match client request path without trailing slash
@router.get("") 
async def get_all_assignments():
    """Get all assignments"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
        SELECT 
            a.AssignmentID,
            a.ProjectID,
            a.ProjectName,
            a.EmployeeID,
            e.Name as EmployeeName,
            a.Role,
            a.AllocationPercent,
            a.StartDate,
            a.EndDate
        FROM [ProjectGovDB].[dbo].[ProjectAssignments] a
        LEFT JOIN [ProjectGovDB].[dbo].[Employees] e ON a.EmployeeID = e.EmployeeID
        ORDER BY a.CreatedAt DESC
        """
        
        cursor.execute(query)
        rows = cursor.fetchall()
        
        assignments = []
        for row in rows:
            assignments.append({
                "AssignmentID": row.AssignmentID,
                "ProjectID": row.ProjectID,
                "ProjectName": row.ProjectName,
                "EmployeeID": row.EmployeeID,
                "EmployeeName": row.EmployeeName,
                "Role": row.Role,
                "AllocationPercent": float(row.AllocationPercent) if row.AllocationPercent else 0.0,
                "StartDate": date_to_str(row.StartDate),
                "EndDate": date_to_str(row.EndDate)
            })
        
        conn.close()
        return assignments
        
    except Exception as e:
        print(f"❌ Error fetching all assignments: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ✅ FIX: Changed route from @router.post("/") to @router.post("") to resolve the 404 error from the client request (http://localhost:8000/api/v1/assignments)
@router.post("", status_code=201)
async def create_assignment(assignment: AssignmentCreate):
    """Create a new resource assignment"""
    try:
        print(f"🔵 Creating new assignment for project {assignment.ProjectID}")
        print(f"   Employee: {assignment.EmployeeID}, Role: {assignment.Role}, Allocation: {assignment.AllocationPercent}%")
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Generate new AssignmentID - get the latest one
        cursor.execute("""
            SELECT TOP 1 AssignmentID 
            FROM [ProjectGovDB].[dbo].[ProjectAssignments] 
            ORDER BY AssignmentID DESC
        """)
        
        last_row = cursor.fetchone()
        if last_row and last_row.AssignmentID:
            # Extract number from A-029 format
            try:
                last_num = int(last_row.AssignmentID.split('-')[1])
                new_num = last_num + 1
            except:
                # Fallback to count if parsing fails
                cursor.execute("SELECT COUNT(*) FROM [ProjectGovDB].[dbo].[ProjectAssignments]")
                new_num = cursor.fetchone()[0] + 1
        else:
            new_num = 1
        
        assignment_id = f"A-{new_num:03d}"
        
        # Insert the assignment with proper field mapping
        query = """
        INSERT INTO [ProjectGovDB].[dbo].[ProjectAssignments]
        (AssignmentID, ProjectID, ProjectName, EmployeeID, Role, AllocationPercent, StartDate, EndDate, CreatedAt, UpdatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, GETDATE(), GETDATE())
        """
        
        cursor.execute(query, (
            assignment_id,
            assignment.ProjectID,
            assignment.ProjectName,
            assignment.EmployeeID,
            assignment.Role,
            float(assignment.AllocationPercent),
            assignment.StartDate,
            assignment.EndDate
        ))
        
        conn.commit()
        conn.close()
        
        print(f"✅ Assignment created successfully: {assignment_id}")
        
        return {
            "AssignmentID": assignment_id,
            "ProjectID": assignment.ProjectID,
            "ProjectName": assignment.ProjectName,
            "EmployeeID": assignment.EmployeeID,
            "Role": assignment.Role,
            "AllocationPercent": assignment.AllocationPercent,
            "StartDate": assignment.StartDate,
            "EndDate": assignment.EndDate,
            "message": "Assignment created successfully"
        }
        
    except Exception as e:
        print(f"❌ Error creating assignment: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create assignment: {str(e)}"
        )


@router.put("/{assignment_id}")
async def update_assignment(assignment_id: str, assignment: AssignmentUpdate):
    """Update an assignment"""
    try:
        print(f"🔵 Updating assignment: {assignment_id}")
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Build dynamic UPDATE query
        update_fields = []
        params = []
        
        if assignment.Role is not None:
            update_fields.append("Role = ?")
            params.append(assignment.Role)
        
        if assignment.AllocationPercent is not None:
            update_fields.append("AllocationPercent = ?")
            params.append(float(assignment.AllocationPercent))
        
        if assignment.StartDate is not None:
            update_fields.append("StartDate = ?")
            params.append(assignment.StartDate)
        
        if assignment.EndDate is not None:
            update_fields.append("EndDate = ?")
            params.append(assignment.EndDate)
        
        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        update_fields.append("UpdatedAt = GETDATE()")
        # assignment_id must be the last parameter for the WHERE clause
        params.append(assignment_id) 
        
        query = f"""
        UPDATE [ProjectGovDB].[dbo].[ProjectAssignments]
        SET {', '.join(update_fields)}
        WHERE AssignmentID = ?
        """
        
        cursor.execute(query, params)
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        conn.close()
        print(f"✅ Updated assignment {assignment_id}")
        return {"message": "Assignment updated successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating assignment: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{assignment_id}")
async def delete_assignment(assignment_id: str):
    """Delete an assignment"""
    try:
        print(f"🔵 Deleting assignment: {assignment_id}")
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
        DELETE FROM [ProjectGovDB].[dbo].[ProjectAssignments]
        WHERE AssignmentID = ?
        """
        
        cursor.execute(query, (assignment_id,))
        conn.commit()
        
        if cursor.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        conn.close()
        print(f"✅ Deleted assignment {assignment_id}")
        return {"message": "Assignment deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error deleting assignment: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))