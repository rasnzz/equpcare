from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import datetime
from datetime import datetime, timedelta

from models.user import User
from models.equipment import Equipment
from models.promo_code import PromoCode
from models.user_promo_usage import UserPromoUsage
from schemas.user import UserCreate, UserUpdate, UserInDB
from schemas.promo_code import PromoCodeCreate, PromoCodeUpdate, PromoCodeResponse
from config.database import get_db
from services.auth import get_current_active_user

router = APIRouter()

@router.get("/users", response_model=List[UserInDB], tags=["Admin"])
async def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all users in the system (admin only)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can view all users"
        )
    
    try:
        users = db.query(User).all()
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/users/{user_id}/toggle-active", tags=["Admin"])
async def toggle_user_active_status(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Toggle a user's active status (admin only)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can modify user status"
        )
    
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Toggle active status
    target_user.is_active = not target_user.is_active
    db.commit()
    db.refresh(target_user)
    
    return {
        "id": target_user.id,
        "username": target_user.username,
        "is_active": target_user.is_active,
        "message": f"User status updated to {'active' if target_user.is_active else 'inactive'}"
    }


@router.put("/users/{user_id}/grant-access", tags=["Admin"])
async def grant_user_access_duration(
    user_id: int,
    days: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Grant additional access days to a user (admin only)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can modify user access"
        )
    
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Extend access by the specified days from current time
    if target_user.access_expires_at:
        # If user already has access, extend from the current expiration time
        new_expiration = target_user.access_expires_at + timedelta(days=days)
    else:
        # If user has no access yet, start counting from now
        new_expiration = datetime.utcnow() + timedelta(days=days)
    
    target_user.access_expires_at = new_expiration
    db.commit()
    db.refresh(target_user)
    
    return {
        "id": target_user.id,
        "username": target_user.username,
        "access_expires_at": target_user.access_expires_at,
        "message": f"Added {days} days access to user"
    }


@router.get("/users/{user_id}/equipment", tags=["Admin"])
async def get_user_equipment(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all equipment for a specific user (admin only)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can view other users' equipment"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    equipment = db.query(Equipment).filter(Equipment.user_id == user_id).all()
    
    return {
        "user_id": user.id,
        "username": user.username,
        "equipment_count": len(equipment),
        "equipment": equipment
    }


@router.get("/system-stats", tags=["Admin"])
async def get_system_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get system-wide statistics (admin only)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can view system statistics"
        )
    
    try:
        # Total users
        total_users = db.query(User).count()
        
        # Active users
        active_users = db.query(User).filter(User.is_active == True).count()
        
        # Expired access users
        expired_users = db.query(User).filter(
            User.access_expires_at != None,
            User.access_expires_at < datetime.utcnow()
        ).count()
        
        # Total equipment
        total_equipment = db.query(Equipment).count()
        
        # Total promo codes
        total_promo_codes = db.query(PromoCode).count()
        
        # Active promo codes
        active_promo_codes = db.query(PromoCode).filter(
            PromoCode.valid_until != None,
            PromoCode.valid_until > datetime.utcnow().date(),  # Compare to date, not datetime
            PromoCode.is_active == True
        ).count()
        
        # Recently created users (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_users = db.query(User).filter(
            User.created_at > seven_days_ago
        ).count()
        
        return {
            "total_users": total_users,
            "active_users": active_users,
            "expired_access_users": expired_users,
            "total_equipment": total_equipment,
            "total_promo_codes": total_promo_codes,
            "active_promo_codes": active_promo_codes,
            "recently_created_users": recent_users,
            "generated_at": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))