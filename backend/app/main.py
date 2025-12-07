# backend/app/main.py

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError
import traceback

from app.routes import auth, projects, employees, departments, assignments


# Lifespan event handler (replaces deprecated on_event)
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown events"""
    # Startup
    print("\n🚀 === STARTING PROJECT GOVERNANCE API ===")
    print("🔍 Registering routes...")
    
    yield  # Application runs here
    
    # Shutdown
    print("\n🛑 === SHUTTING DOWN PROJECT GOVERNANCE API ===")
    print("✅ Cleanup complete\n")


# Initialize FastAPI app with lifespan
app = FastAPI(
    title="Project Governance API",
    description="Project Governance System API",
    version="1.0.0",
    redirect_slashes=False,
    lifespan=lifespan
)


# Add CORS middleware - MUST be added BEFORE other middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)


# Global exception handlers
@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    """Handle SQLAlchemy database errors"""
    error_msg = str(exc.orig) if hasattr(exc, 'orig') else str(exc)
    print(f"❌ Database Error: {error_msg}")
    print(f"📍 Request: {request.method} {request.url}")
    traceback.print_exc()
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Database error occurred. Please check if the table has triggers that need implicit_returning=False",
            "error_type": "DatabaseError",
            "message": error_msg[:200]  # Truncate long error messages
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle request validation errors"""
    print(f"❌ Validation Error: {exc.errors()}")
    print(f"📍 Request: {request.method} {request.url}")
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "body": exc.body
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle all other exceptions"""
    print(f"❌ Unexpected Error: {str(exc)}")
    print(f"📍 Request: {request.method} {request.url}")
    traceback.print_exc()
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected error occurred",
            "error_type": type(exc).__name__,
            "message": str(exc)
        }
    )


print("🔍 Checking imported routers...")
print(f"   ✓ auth router: {auth.router}")
print(f"   ✓ projects router: {projects.router}")
print(f"   ✓ employees router: {employees.router}")
print(f"   ✓ departments router: {departments.router}")
print(f"   ✓ assignments router: {assignments.router}")


# Include routers
# Auth and Employees already have prefixes in their files
app.include_router(auth.router)
app.include_router(employees.router)

# Add prefixes for other routers
app.include_router(projects.router, prefix="/api/v1/projects", tags=["Projects"])
app.include_router(departments.router, prefix="/api/v1/departments", tags=["Departments"])
app.include_router(assignments.router, prefix="/api/v1/assignments", tags=["Assignments"])


@app.get("/")
async def root():
    """API Root endpoint"""
    return {
        "message": "Welcome to Project Governance API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "message": "API is running",
        "version": "1.0.0"
    }


@app.get("/api/routes")
async def list_routes():
    """List all registered routes"""
    routes = []
    for route in app.routes:
        if hasattr(route, 'methods') and hasattr(route, 'path'):
            routes.append({
                "path": route.path,
                "methods": list(route.methods),
                "name": route.name
            })
    return {"total": len(routes), "routes": routes}


# Print routes on startup
print("\n📋 === REGISTERED ROUTES ===")
for route in app.routes:
    if hasattr(route, 'methods') and hasattr(route, 'path'):
        methods = ','.join(route.methods)
        print(f"   {methods:15} {route.path}")
print("=" * 60 + "\n")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
