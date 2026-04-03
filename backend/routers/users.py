from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from schemas import user as user_schema
from models.user import User
from config.database import get_db
from services.auth import get_current_user, get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[user_schema.UserInDB])
def get_users(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view all users")
    
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@router.get("/{user_id}", response_model=user_schema.UserInDB)
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Regular users can only see themselves, admins can see anyone
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this user")
    
    return user

@router.put("/{user_id}", response_model=user_schema.UserInDB)
def update_user(
    user_id: int,
    user_update: user_schema.UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Only admin or user themselves can update
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this user")
    
    # Update only provided fields
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    
    db.commit()
    db.refresh(user)
    return user

@router.patch("/{user_id}/toggle-active", response_model=user_schema.UserInDB)
def toggle_user_active_status(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only admins can toggle user active status
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to modify user status")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user