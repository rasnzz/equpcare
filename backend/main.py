from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, equipment, users, promo_codes, maintenance, dashboard, maintenance_rules, maintenance_scheduler, notifications
from routers import admin
from config.database import engine, Base

# Import all models to ensure they're registered with Base metadata
from models.user import User
from models.employee import Employee
from models.equipment import Equipment
from models.maintenance_log import MaintenanceLog
from models.maintenance_rule import MaintenanceRule
from models.notification import Notification
from models.promo_code import PromoCode
from models.user_promo_usage import UserPromoUsage

import os

# Create database tables
print("Initializing database tables...")
Base.metadata.create_all(bind=engine)
print("Database tables initialized!")

# Create default admin user if it doesn't exist
from models.user import User
from passlib.context import CryptContext
from sqlalchemy.orm import sessionmaker

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

admin_user = db.query(User).filter(User.username == 'admin').first()
if not admin_user:
    print("Creating default admin user...")
    # Use direct bcrypt to avoid compatibility issues
    import bcrypt
    password = "admin123".encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed_password = bcrypt.hashpw(password, salt).decode('utf-8')
    
    admin_user_obj = User(
        username='admin',
        email='admin@equipcare.com',
        full_name='Admin User',
        hashed_password=hashed_password,
        role='admin',
        is_active=True
    )
    
    db.add(admin_user_obj)
    db.commit()
    print("Default admin user created!")
else:
    print("Admin user already exists.")
    # Check if admin user is inactive and make active if so
    if not admin_user.is_active:
        print("Admin user was inactive, making active...")
        admin_user.is_active = True
        db.commit()
    # Check if admin password needs to be reset due to hash issues
    try:
        import bcrypt
        password = "admin123".encode('utf-8')
        stored_hash = admin_user.hashed_password.encode('utf-8')
        test_verify = bcrypt.checkpw(password, stored_hash)
        print(f"Admin password verification test: {test_verify}")
    except Exception as e:
        print(f"Admin password hash issue detected: {e}")
        print("Resetting admin password hash...")
        import bcrypt
        password = "admin123".encode('utf-8')
        salt = bcrypt.gensalt(rounds=12)
        new_hashed_password = bcrypt.hashpw(password, salt).decode('utf-8')
        admin_user.hashed_password = new_hashed_password
        admin_user.is_active = True  # Ensure admin is active when resetting password
        db.commit()
        print("Admin password hash reset successfully!")

db.close()

app = FastAPI(
    title="EquipCare API",
    description="Platform for technical consulting and equipment management",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(equipment.router, prefix="/api/equipment", tags=["Equipment"])
app.include_router(promo_codes.router, prefix="/api/promo-codes", tags=["Promo Codes"])
app.include_router(maintenance.router, prefix="/api/maintenance", tags=["Maintenance"])
app.include_router(maintenance_rules.router, prefix="/api/maintenance-rules", tags=["Maintenance Rules"])
app.include_router(maintenance_scheduler.router, prefix="/api/maintenance-scheduler", tags=["Maintenance Scheduler"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])

@app.get("/")
def read_root():
    return {"message": "Welcome to EquipCare API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

# Initialize the task scheduler when the application starts
from tasks.scheduler import start_scheduler

@app.on_event("startup")
async def startup_event():
    print("Starting EquipCare application...")
    print("Initializing background task scheduler...")
    start_scheduler()
    print("Background task scheduler initialized.")

@app.on_event("shutdown")
async def shutdown_event():
    from tasks.scheduler import shutdown_scheduler
    print("Shutting down background task scheduler...")
    shutdown_scheduler()
    print("Background task scheduler shut down.")