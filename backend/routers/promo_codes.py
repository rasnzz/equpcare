from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from schemas import promo_code as promo_code_schema
from models.promo_code import PromoCode
from models.user_promo_usage import UserPromoUsage
from models.user import User
from config.database import get_db
from services.auth import get_current_user, get_current_active_user

router = APIRouter()

@router.post("/", response_model=promo_code_schema.PromoCodeResponse)
def create_promo_code(
    promo_code: promo_code_schema.PromoCodeCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create promo codes")
    
    # Check if promo code already exists
    existing_code = db.query(PromoCode).filter(PromoCode.code == promo_code.code).first()
    if existing_code:
        raise HTTPException(status_code=400, detail="Promo code already exists")
    
    db_promo_code = PromoCode(
        **promo_code.dict(),
        created_by=current_user.id
    )
    db.add(db_promo_code)
    db.commit()
    db.refresh(db_promo_code)
    return db_promo_code

@router.get("/{promo_code_id}", response_model=promo_code_schema.PromoCodeResponse)
def get_promo_code(
    promo_code_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can view promo codes")
    
    promo_code = db.query(PromoCode).filter(PromoCode.id == promo_code_id).first()
    if not promo_code:
        raise HTTPException(status_code=404, detail="Promo code not found")
    
    return promo_code

@router.put("/{promo_code_id}", response_model=promo_code_schema.PromoCodeResponse)
def update_promo_code(
    promo_code_id: int,
    promo_code_update: promo_code_schema.PromoCodeUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can update promo codes")
    
    promo_code = db.query(PromoCode).filter(PromoCode.id == promo_code_id).first()
    if not promo_code:
        raise HTTPException(status_code=404, detail="Promo code not found")
    
    # Update only provided fields
    update_data = promo_code_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(promo_code, field, value)
    
    db.commit()
    db.refresh(promo_code)
    return promo_code

@router.get("/", response_model=List[promo_code_schema.PromoCodeResponse])
def get_promo_codes(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can view all promo codes")
    
    promo_codes = db.query(PromoCode).offset(skip).limit(limit).all()
    return promo_codes

@router.delete("/{promo_code_id}")
def delete_promo_code(
    promo_code_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only allow if current user is admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can delete promo codes")
    
    promo_code = db.query(PromoCode).filter(PromoCode.id == promo_code_id).first()
    if not promo_code:
        raise HTTPException(status_code=404, detail="Promo code not found")
    
    # Check if the promo code has been used - if so, prevent deletion
    usage_count = db.query(UserPromoUsage).filter(UserPromoUsage.promo_code_id == promo_code_id).count()
    if usage_count > 0:
        raise HTTPException(status_code=400, detail="Cannot delete promo code that has been used")
    
    db.delete(promo_code)
    db.commit()
    
    return {"message": "Promo code deleted successfully"}

@router.post("/redeem")
def redeem_promo_code(
    redeem_request: promo_code_schema.PromoCodeRedeem,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Find the promo code
    promo_code = db.query(PromoCode).filter(PromoCode.code == redeem_request.code).first()
    if not promo_code:
        raise HTTPException(status_code=400, detail="Invalid promo code")
    
    # Check if promo code is active
    if not promo_code.is_active:
        raise HTTPException(status_code=400, detail="Promo code is not active")
    
    # Check if promo code has expired
    if promo_code.valid_until and promo_code.valid_until < datetime.utcnow().date():
        raise HTTPException(status_code=400, detail="Promo code has expired")
    
    # Check if promo code has reached max uses
    if promo_code.max_uses is not None and promo_code.used_count >= promo_code.max_uses:
        raise HTTPException(status_code=400, detail="Promo code has reached maximum uses")
    
    # Check if user has already used this promo code
    existing_usage = db.query(UserPromoUsage).filter(
        UserPromoUsage.user_id == current_user.id,
        UserPromoUsage.promo_code_id == promo_code.id
    ).first()
    
    if existing_usage:
        raise HTTPException(status_code=400, detail="You have already used this promo code")
    
    # Record usage
    usage_record = UserPromoUsage(
        user_id=current_user.id,
        promo_code_id=promo_code.id
    )
    db.add(usage_record)
    
    # Increment used count
    promo_code.used_count += 1
    db.add(promo_code)
    
    # Update user's access expiration
    if promo_code.duration_days is not None:
        if current_user.access_expires_at:
            # Extend from current expiration date
            new_exp_date = current_user.access_expires_at + timedelta(days=promo_code.duration_days)
        else:
            # Start from now
            new_exp_date = datetime.utcnow() + timedelta(days=promo_code.duration_days)
        current_user.access_expires_at = new_exp_date
        db.add(current_user)
    
    db.commit()
    
    return {"message": "Promo code successfully redeemed"}