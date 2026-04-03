from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from jose import jwt
from passlib.context import CryptContext

from schemas import user, auth
from models.user import User
from config.database import get_db
from services.auth import authenticate_user, create_access_token, get_current_user, get_password_hash, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

# Standard OAuth2 login endpoint for form data
@router.post("/token", response_model=auth.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    try:
        username = form_data.username
        password = form_data.password
        
        user = authenticate_user(db, username, password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Check if user's access has expired
        if user.access_expires_at and user.access_expires_at < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access has expired. Please contact administrator for new access."
            )
        
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer"}
    except HTTPException:
        # Re-raise HTTP exceptions (like 401, 403)
        raise
    except Exception as e:
        # Handle other exceptions
        print(f"Unexpected error in form login: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Also provide JSON login endpoint for frontend compatibility
@router.post("/token/json", response_model=auth.Token)
async def login_for_access_token_json(login_request: auth.LoginRequest, db: Session = Depends(get_db)):
    try:
        user = authenticate_user(db, login_request.username, login_request.password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Check if user's access has expired
        if user.access_expires_at and user.access_expires_at < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access has expired. Please contact administrator for new access."
            )

        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer"}
    except HTTPException:
        # Re-raise HTTP exceptions (like 401, 403)
        raise
    except Exception as e:
        # Handle other exceptions that might cause 500 errors
        print(f"Unexpected error in JSON login: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

@router.post("/register", response_model=user.UserInDB)
async def register_user(registration: auth.RegisterRequest, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter((User.username == registration.username) | (User.email == registration.email)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already registered")
    
    # Promo code is required for registration
    if not registration.promo_code or not registration.promo_code.strip():
        raise HTTPException(status_code=400, detail="Promo code is required for registration")
    
    # Validate the promo code against the database
    from models.promo_code import PromoCode
    from datetime import datetime
    
    promo_code_record = db.query(PromoCode).filter(
        PromoCode.code == registration.promo_code.strip()
    ).first()
    
    if not promo_code_record:
        raise HTTPException(status_code=400, detail="Invalid promo code")
    
    # Check if the promo code is active
    if not promo_code_record.is_active:
        raise HTTPException(status_code=400, detail="This promo code is not active")
    
    # Check if the promo code has expired
    if promo_code_record.valid_until and promo_code_record.valid_until < datetime.utcnow().date():
        raise HTTPException(status_code=400, detail="This promo code has expired")
    
    # Check if the promo code has reached the maximum number of uses
    if (promo_code_record.max_uses is not None and 
        promo_code_record.used_count >= promo_code_record.max_uses):
        raise HTTPException(status_code=400, detail="This promo code has reached maximum uses")
    
    # Use the consistent password hashing function to ensure compatibility
    try:
        hashed_password = get_password_hash(registration.password)
    except Exception as e:
        print(f"Password hashing error during registration: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(status_code=500, detail="Error during password hashing")
    
    # Create the new user
    db_user = User(
        username=registration.username,
        email=registration.email,
        full_name=registration.full_name,
        hashed_password=hashed_password,
        role="client",  # Default role for new registrations
        is_active=True,  # New users are active by default
        access_expires_at=None  # Initially no expiration  
    )
    
    try:
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    except Exception as e:
        db.rollback()
        print(f"Database error during registration: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Database error during registration")
    
    return db_user

@router.post("/change-password")
async def change_password(
    request: auth.ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify the current password
    if not authenticate_user(db, current_user.username, request.current_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Hash the new password
    try:
        hashed_new_password = get_password_hash(request.new_password)
    except Exception as e:
        print(f"Password hashing error during change: {e}")
        raise HTTPException(status_code=500, detail="Error during password change")
    
    # Update the user's password
    current_user.hashed_password = hashed_new_password
    db.commit()
    
    return {"message": "Password changed successfully"}

@router.get("/me", response_model=user.UserInDB)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user