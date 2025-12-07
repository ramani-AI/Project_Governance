# backend/reset_active_passwords.py
# Set all Active users' password to "password"

from sqlalchemy.orm import Session
from app.core.db import SessionLocal
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.models.project import Project
from app.core.security import hash_password

def reset_active_passwords():
    """Set all Active users' password to 'password'"""
    db: Session = SessionLocal()
    
    # The password all Active users will have
    standard_password = "password"
    
    try:
        # Get all Active users
        active_users = db.query(User).filter(User.Status == "Active").all()
        
        print(f"Found {len(active_users)} Active users")
        print(f"Setting all passwords to: '{standard_password}'\n")
        
        # Hash the password once
        hashed_password = hash_password(standard_password)
        
        # Update all Active users
        for user in active_users:
            user.Password = hashed_password
            print(f"✅ Updated: {user.Email}")
        
        # Commit all changes
        db.commit()
        
        print(f"\n✅ Successfully updated {len(active_users)} Active users!")
        print(f"\n📝 Login credentials for ALL Active users:")
        print(f"   Email: <their email address>")
        print(f"   Password: {standard_password}")
        print(f"\n🚀 Examples:")
        
        # Show first 5 as examples
        for user in active_users[:5]:
            print(f"   - {user.Email} / {standard_password}")
        
        if len(active_users) > 5:
            print(f"   ... and {len(active_users) - 5} more")
        
        print(f"\n✅ Go to http://localhost:3000 and login!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_active_passwords()
