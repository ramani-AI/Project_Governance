from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from fastapi import FastAPI

def add_cors_middleware(app: FastAPI):
    """Add CORS middleware to allow frontend requests"""
    
    # List of allowed origins
    allowed_origins = [
        "http://localhost:3000",      # Vite dev server
        "http://localhost:5173",      # Alternative Vite port
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],  # Allow all HTTP methods
        allow_headers=["*"],  # Allow all headers
    )

def add_exception_handlers(app: FastAPI):
    """Add global exception handlers"""
    
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=500,
            content={"detail": str(exc)}
        )

def setup_middleware(app: FastAPI):
    """Setup all middleware"""
    add_cors_middleware(app)
    add_exception_handlers(app)
