# backend/app/core/security.py
# JWT and password hashing utilities

from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from app.config import settings
import bcrypt

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    print(f"🔐 Hashing password: '{password}'")
    
    # Convert password to bytes
    password_bytes = password.encode('utf-8')
    
    # Generate salt and hash
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    
    # Return as string
    hashed_str = hashed.decode('utf-8')
    print(f"🔐 Hash created: {hashed_str[:60]}...")
    return hashed_str

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    print(f"\n🔍 === PASSWORD VERIFICATION DEBUG ===")
    print(f"🔍 Plain password: '{plain_password}'")
    print(f"🔍 Plain password length: {len(plain_password)}")
    print(f"🔍 Hashed password: {hashed_password[:60]}...")
    print(f"🔍 Hash length: {len(hashed_password)}")
    
    try:
        # Convert to bytes
        password_bytes = plain_password.encode('utf-8')
        hashed_bytes = hashed_password.encode('utf-8')
        
        print(f"🔍 Password bytes: {password_bytes}")
        print(f"🔍 Hash starts with: {hashed_password[:10]}")
        
        # Check password
        result = bcrypt.checkpw(password_bytes, hashed_bytes)
        
        print(f"🔍 bcrypt.checkpw result: {result}")
        print(f"🔍 === END PASSWORD VERIFICATION DEBUG ===\n")
        
        return result
        
    except Exception as e:
        print(f"❌ Password verification error: {e}")
        import traceback
        traceback.print_exc()
        print(f"🔍 === END PASSWORD VERIFICATION DEBUG ===\n")
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError as e:
        print(f"Token decode error: {e}")
        return None

def get_password_hash(password: str) -> str:
    """Alias for hash_password"""
    return hash_password(password)
