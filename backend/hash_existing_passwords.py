# backend/hash_existing_passwords.py
# One-time script to hash existing plain-text passwords

from sqlalchemy.orm import Session
from app.core.db import SessionLocal, engine

# Import ALL models to ensure relationships work
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.models.project import Project

# Import security functions
from app.core.security import hash_password

def hash_all_passwords():
    """Hash all plain-text passwords in Users table"""
    db: Session = SessionLocal()
    
    try:
        # Get all users
        users = db.query(User).all()
        
        print(f"Found {len(users)} users")
        
        for user in users:
            current_password = user.Password
            
            # Check if already hashed (bcrypt hashes start with $2b$ or $2a$)
            if not current_password.startswith('$2'):
                print(f"\nHashing password for user: {user.Email}")
                
                # Hash the plain password
                hashed = hash_password(current_password)
                user.Password = hashed
                
                print(f"  Old: {current_password}")
                print(f"  New: {hashed[:60]}...")
            else:
                print(f"\nUser {user.Email} already has hashed password - skipping")
        
        # Commit all changes
        db.commit()
        print("\n✅ All passwords hashed successfully!")
        
        # Show examples for testing
        print("\n📝 You can now login with:")
        for user in users:
            print(f"   Email: {user.Email}")
            print(f"   Password: (use the original plain password)")
            print()
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    hash_all_passwords()
