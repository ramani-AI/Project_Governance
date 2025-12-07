# backend/app/crud/user.py
# CRUD operations for User

from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password, verify_password

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.Email == email).first()

def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.UserID == user_id).first()

def create_user(db: Session, user_in: UserCreate):
    """Create a new user with hashed password"""
    hashed_password = hash_password(user_in.Password)
    db_user = User(
        EmployeeID=user_in.EmployeeID,
        Name=user_in.Name,
        Email=user_in.Email,
        Password=hashed_password,
        Status="Inactive"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str):
    """Authenticate user with email and password"""
    print(f"\n🔍 === AUTHENTICATION DEBUG ===")
    print(f"🔍 Email: {email}")
    print(f"🔍 Password length: {len(password)}")
    print(f"🔍 Password value: '{password}'")
    
    # Get user by email
    user = get_user_by_email(db, email)
    if not user:
        print(f"❌ User not found: {email}")
        return None
    
    print(f"✅ User found: {user.Email}")
    print(f"🔍 User Status: {user.Status}")
    print(f"🔍 DB Password hash: {user.Password[:60]}...")
    print(f"🔍 Hash length: {len(user.Password)}")
    
    # Verify password
    print(f"🔍 Calling verify_password...")
    is_valid = verify_password(password, user.Password)
    print(f"🔍 Password verification result: {is_valid}")
    
    if not is_valid:
        print(f"❌ Password verification FAILED")
        print(f"🔍 === END AUTHENTICATION DEBUG ===\n")
        return None
    
    print(f"✅ Authentication SUCCESSFUL!")
    print(f"🔍 === END AUTHENTICATION DEBUG ===\n")
    return user

def activate_user(db: Session, user_id: int):
    """Activate a user by setting status to Active"""
    user = get_user_by_id(db, user_id)
    if user:
        user.Status = "Active"
        db.commit()
        db.refresh(user)
    return user

def change_password(db: Session, user_id: int, new_password: str):
    """Change user password"""
    user = get_user_by_id(db, user_id)
    if user:
        user.Password = hash_password(new_password)
        db.commit()
        db.refresh(user)
    return user

def list_users(db: Session, skip: int = 0, limit: int = 50):
    """Get list of users with pagination"""
    return db.query(User).offset(skip).limit(limit).all()

def get_total_users(db: Session):
    """Get total count of users"""
    return db.query(User).count()
