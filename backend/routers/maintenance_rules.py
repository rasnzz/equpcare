from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from models.user import User
from models.maintenance_rule import MaintenanceRule
from schemas.maintenance_rule import MaintenanceRuleCreate, MaintenanceRuleUpdate, MaintenanceRuleOut
from config.database import get_db
from services.auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[MaintenanceRuleOut], tags=["Maintenance Rules"])
async def get_maintenance_rules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all maintenance rules for the current user"""
    try:
        # Admin users can view all rules, regular users only their own
        if current_user.role == "admin":
            rules = db.query(MaintenanceRule).all()
        else:
            rules = db.query(MaintenanceRule).filter(
                (MaintenanceRule.user_id == current_user.id) | 
                (MaintenanceRule.is_global == True)
            ).all()
        
        return rules
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving maintenance rules: {str(e)}")


@router.post("/", response_model=MaintenanceRuleOut, tags=["Maintenance Rules"])
async def create_maintenance_rule(
    rule: MaintenanceRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new maintenance rule"""
    try:
        # Check if user has permission
        if current_user.role != "admin" and rule.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to create this rule")
        
        # Validate that either interval_days or interval_hours is set
        if rule.interval_days is None and rule.interval_hours is None:
            raise HTTPException(status_code=400, detail="Either interval_days or interval_hours must be set")
        
        # Create new rule
        db_rule = MaintenanceRule(
            user_id=rule.user_id,
            equipment_type=rule.equipment_type,
            interval_days=rule.interval_days,
            interval_hours=rule.interval_hours,
            priority=rule.priority or 0,
            is_global=rule.is_global or False
        )
        
        db.add(db_rule)
        db.commit()
        db.refresh(db_rule)
        
        return db_rule
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating maintenance rule: {str(e)}")


@router.get("/{rule_id}", response_model=MaintenanceRuleOut, tags=["Maintenance Rules"])
async def get_maintenance_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific maintenance rule by ID"""
    try:
        rule = db.query(MaintenanceRule).filter(
            MaintenanceRule.id == rule_id
        ).first()
        
        if not rule:
            raise HTTPException(status_code=404, detail="Maintenance rule not found")
        
        # Check if user has permission
        if current_user.role != "admin" and rule.user_id != current_user.id and not rule.is_global:
            raise HTTPException(status_code=403, detail="Not authorized to view this rule")
        
        return rule
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving maintenance rule: {str(e)}")


@router.put("/{rule_id}", response_model=MaintenanceRuleOut, tags=["Maintenance Rules"])
async def update_maintenance_rule(
    rule_id: int,
    rule_update: MaintenanceRuleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a specific maintenance rule by ID"""
    try:
        db_rule = db.query(MaintenanceRule).filter(
            MaintenanceRule.id == rule_id
        ).first()
        
        if not db_rule:
            raise HTTPException(status_code=404, detail="Maintenance rule not found")
        
        # Check if user has permission
        if current_user.role != "admin" and db_rule.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to update this rule")
        
        # Update fields
        update_data = rule_update.dict(exclude_unset=True)
        
        # Validate that either interval_days or interval_hours is set
        if "interval_days" in update_data or "interval_hours" in update_data:
            interval_days = update_data.get("interval_days", db_rule.interval_days)
            interval_hours = update_data.get("interval_hours", db_rule.interval_hours)
            
            if interval_days is None and interval_hours is None:
                raise HTTPException(status_code=400, detail="Either interval_days or interval_hours must be set")
        
        for field, value in update_data.items():
            setattr(db_rule, field, value)
        
        db.commit()
        db.refresh(db_rule)
        
        return db_rule
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error updating maintenance rule: {str(e)}")


@router.delete("/{rule_id}", tags=["Maintenance Rules"])
async def delete_maintenance_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a specific maintenance rule by ID"""
    try:
        db_rule = db.query(MaintenanceRule).filter(
            MaintenanceRule.id == rule_id
        ).first()
        
        if not db_rule:
            raise HTTPException(status_code=404, detail="Maintenance rule not found")
        
        # Check if user has permission
        if current_user.role != "admin" and db_rule.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this rule")
        
        db.delete(db_rule)
        db.commit()
        
        return {"message": "Maintenance rule deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error deleting maintenance rule: {str(e)}")