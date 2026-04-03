"""
Database initialization script for EquipCare
"""

import os
import sys
from pathlib import Path

# Add the parent directory to the path so we can import from upper levels
sys.path.append(str(Path(__file__).parent.parent))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from config.database import Base, DATABASE_URL
from models.user import User
from passlib.context import CryptContext

def init_db():
    # Create database tables
    engine = create_engine(DATABASE_URL)
    Base.metadata.create_all(bind=engine)
    
    # Optionally create a default admin user
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    # Check if admin user already exists
    admin_user = db.query(User).filter(User.username == "admin").first()
    if not admin_user:
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        
        hashed_password = pwd_context.hash("admin123")  # Change this in production!
        
        admin = User(
            username="admin",
            email="admin@equipcare.com",
            full_name="Admin User",
            hashed_password=hashed_password,
            role="admin",
            is_active=True
        )
        
        db.add(admin)
        db.commit()
        print("Admin user created with username 'admin' and password 'admin123'")
    
    db.close()

if __name__ == "__main__":
    init_db()