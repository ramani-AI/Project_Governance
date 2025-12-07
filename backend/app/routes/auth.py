from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from datetime import timedelta
from app.core.db import get_db
from app.core.security import create_access_token, decode_token, verify_password
from app.schemas.user import UserLogin, UserCreate, UserChangePassword, UserForgotPassword, TokenResponse, UserResponse
from app.crud import user as crud_user
from app.models.user import User as UserModel
from app.config import settings

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

# -------------------------------
# Dependency functions
# -------------------------------
async def get_bearer_token(authorization: str = Header(None)):
    """Extract bearer token from Authorization header"""
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing authorization header")
    
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    
    return parts[1]

async def get_current_user(token: str = Depends(get_bearer_token), db: Session = Depends(get_db)):
    """Get current authenticated user from JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials"
    )
    
    payload = decode_token(token)
    if payload is None:
        raise credentials_exception
    
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = crud_user.get_user_by_id(db, int(user_id))
    if user is None:
        raise credentials_exception
    
    return user

# -------------------------------
# Routes
# -------------------------------
@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = crud_user.authenticate_user(db, credentials.Email, credentials.Password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.UserID), "email": user.Email},
        expires_delta=access_token_expires
    )
    
    return {
        "AccessToken": access_token,
        "TokenType": "bearer",
        "User": UserResponse.from_orm(user)
    }

@router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    existing_user = crud_user.get_user_by_email(db, user.Email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    new_user = crud_user.create_user(db, user)
    
    return UserResponse.from_orm(new_user)

@router.post("/change-password")
async def change_password(
    data: UserChangePassword,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = crud_user.get_user_by_id(db, current_user.UserID)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    if not verify_password(data.OldPassword, user.Password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Old password is incorrect")
    
    updated_user = crud_user.change_password(db, current_user.UserID, data.NewPassword)
    return {"message": "Password changed successfully", "user": UserResponse.from_orm(updated_user)}


@router.post("/forgot-password")
async def forgot_password(data: UserForgotPassword, db: Session = Depends(get_db)):
    """Request password reset (sends email with reset link)"""
    user = crud_user.get_user_by_email(db, data.Email)
    if not user:
        # Don't reveal if email exists
        return {"message": "If email exists, reset link will be sent"}
    
    # TODO: Send email with reset token
    reset_token = create_access_token(data={"sub": str(user.UserID), "type": "reset"}, expires_delta=timedelta(hours=1))
    
    return {"message": "Password reset email sent", "reset_token": reset_token}

@router.post("/activate")
async def activate_user(user_id: int, db: Session = Depends(get_db)):
    """Activate user (change status from Inactive to Active)"""
    user = crud_user.activate_user(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    return {"message": "User activated successfully", "user": UserResponse.from_orm(user)}

# Helper function to get current user from token
async def get_current_user(token: str = Depends(get_bearer_token), db: Session = Depends(get_db)):
    """Get current authenticated user from JWT token"""
    from fastapi.security import HTTPBearer, HTTPAuthCredentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials"
    )
    
    payload = decode_token(token)
    if payload is None:
        raise credentials_exception
    
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = crud_user.get_user_by_id(db, int(user_id))
    if user is None:
        raise credentials_exception
    
    return user

def get_bearer_token(auth_header: str = None):
    """Extract bearer token from Authorization header"""
    if not auth_header:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing authorization header")
    
    parts = auth_header.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    
    return parts[1]
