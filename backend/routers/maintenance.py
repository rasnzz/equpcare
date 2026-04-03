from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from schemas import maintenance_rule as maintenance_rule_schema, equipment as equipment_schema
from models.maintenance_rule import MaintenanceRule
from models.equipment import Equipment
from models.maintenance_log import MaintenanceLog
from models.user import User
from config.database import get_db
from services.auth import get_current_user, get_current_active_user

router = APIRouter()

# Routes for maintenance rules
@router.post("/rules", response_model=maintenance_rule_schema.MaintenanceRuleOut)
def create_maintenance_rule(
    rule: maintenance_rule_schema.MaintenanceRuleCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # For global rules, only admins can create
    if rule.is_global and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create global maintenance rules")
    
    # For user-specific rules, set the user_id to current user
    if not rule.is_global:
        rule_data = rule.dict()
        rule_data['user_id'] = current_user.id
    else:
        # Global rules don't have a user_id
        rule_data = rule.dict()
        rule_data['user_id'] = None

    db_rule = MaintenanceRule(**rule_data)
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule

@router.get("/rules/{rule_id}", response_model=maintenance_rule_schema.MaintenanceRuleOut)
def get_maintenance_rule(
    rule_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rule = db.query(MaintenanceRule).filter(MaintenanceRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Maintenance rule not found")
    
    # Users can only access their own rules unless they're admin
    if rule.user_id != current_user.id and not rule.is_global and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to access this rule")
    
    return rule

@router.put("/rules/{rule_id}", response_model=maintenance_rule_schema.MaintenanceRuleOut)
def update_maintenance_rule(
    rule_id: int,
    rule_update: maintenance_rule_schema.MaintenanceRuleUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rule = db.query(MaintenanceRule).filter(MaintenanceRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Maintenance rule not found")
    
    # Only admins can update global rules
    if rule.is_global and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can update global maintenance rules")
    
    # Regular users can only update their own rules
    if not rule.is_global and rule.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this rule")
    
    # Update only provided fields
    update_data = rule_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(rule, field, value)
    
    db.commit()
    db.refresh(rule)
    return rule

@router.delete("/rules/{rule_id}")
def delete_maintenance_rule(
    rule_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    rule = db.query(MaintenanceRule).filter(MaintenanceRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Maintenance rule not found")
    
    # Only admins can delete global rules
    if rule.is_global and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can delete global maintenance rules")
    
    # Regular users can only delete their own rules
    if not rule.is_global and rule.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this rule")
    
    db.delete(rule)
    db.commit()
    return {"message": "Maintenance rule deleted successfully"}

@router.get("/rules", response_model=List[maintenance_rule_schema.MaintenanceRuleOut])
def get_maintenance_rules(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    # Admins can see all rules, others can see only their own and global rules
    if current_user.role == "admin":
        rules = db.query(MaintenanceRule).offset(skip).limit(limit).all()
    else:
        rules = db.query(MaintenanceRule).filter(
            (MaintenanceRule.user_id == current_user.id) | (MaintenanceRule.is_global == True)
        ).offset(skip).limit(limit).all()
    
    return rules