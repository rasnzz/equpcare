from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List
import asyncio

from models.user import User
from models.equipment import Equipment
from models.maintenance_rule import MaintenanceRule
from models.maintenance_log import MaintenanceLog
from config.database import get_db
from services.auth import get_current_active_user

router = APIRouter()

def calculate_next_maintenance_date(
    last_maintenance_date: datetime,
    rule: MaintenanceRule
) -> datetime:
    """
    Calculate the next maintenance date based on the maintenance rule
    """
    if not last_maintenance_date:
        # If no last maintenance, use current date
        last_maintenance_date = datetime.now()
    
    if rule.interval_days:
        next_date = last_maintenance_date + timedelta(days=rule.interval_days)
    elif rule.interval_hours:
        next_date = last_maintenance_date + timedelta(hours=rule.interval_hours)
    else:
        raise ValueError("Either interval_days or interval_hours must be set in rule")
    
    return next_date

@router.post("/calculate-next-maintenance/{equipment_id}", tags=["Maintenance Scheduler"])
async def calculate_next_maintenance(
    equipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Calculate the next maintenance date for a specific equipment
    based on applicable maintenance rules
    """
    try:
        # Get the equipment
        equipment = db.query(Equipment).filter(
            Equipment.id == equipment_id,
            Equipment.user_id == current_user.id
        ).first()
        
        if not equipment:
            raise HTTPException(status_code=404, detail="Equipment not found or not owned by user")
        
        # Find the most appropriate maintenance rule
        # First, look for user-specific rules for this equipment type
        user_rule = db.query(MaintenanceRule).filter(
            MaintenanceRule.user_id == current_user.id,
            MaintenanceRule.equipment_type == equipment.type
        ).order_by(MaintenanceRule.priority.desc()).first()
        
        # If no user-specific rule found, look for global rules
        if not user_rule:
            user_rule = db.query(MaintenanceRule).filter(
                MaintenanceRule.is_global == True,
                MaintenanceRule.equipment_type == equipment.type
            ).order_by(MaintenanceRule.priority.desc()).first()
        
        # If still no rule found, use default (could be set in settings)
        if not user_rule:
            # Default: every 30 days
            default_next = (equipment.last_to_date or datetime.now()) + timedelta(days=30)
            return {
                "equipment_id": equipment.id,
                "equipment_type": equipment.type,
                "next_maintenance_date": default_next.isoformat(),
                "rule_used": "default",
                "calculated_based_on": "default_30_days"
            }
        
        # Calculate next maintenance date based on rule
        last_maintenance = equipment.last_to_date or datetime.now()
        next_maintenance = calculate_next_maintenance_date(last_maintenance, user_rule)
        
        # Update the equipment's next maintenance date in the database
        equipment.next_to_date = next_maintenance.date()
        db.commit()
        db.refresh(equipment)
        
        return {
            "equipment_id": equipment.id,
            "equipment_type": equipment.type,
            "next_maintenance_date": next_maintenance.date().isoformat(),
            "rule_used": "user_specific" if user_rule.user_id else "global",
            "calculated_based_on": f"interval_{user_rule.interval_days}_days" if user_rule.interval_days else f"interval_{user_rule.interval_hours}_hours",
            "rule_priority": user_rule.priority
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating next maintenance: {str(e)}")

@router.post("/schedule-all-maintenance", tags=["Maintenance Scheduler"])
async def schedule_all_maintenance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Schedule maintenance for all equipment for the current user
    """
    try:
        # Get all equipment for the current user
        equipment_list = db.query(Equipment).filter(
            Equipment.user_id == current_user.id
        ).all()
        
        results = []
        for equipment in equipment_list:
            try:
                # Find the most appropriate maintenance rule
                user_rule = db.query(MaintenanceRule).filter(
                    MaintenanceRule.user_id == current_user.id,
                    MaintenanceRule.equipment_type == equipment.type
                ).order_by(MaintenanceRule.priority.desc()).first()
                
                # If no user-specific rule found, look for global rules
                if not user_rule:
                    user_rule = db.query(MaintenanceRule).filter(
                        MaintenanceRule.is_global == True,
                        MaintenanceRule.equipment_type == equipment.type
                    ).order_by(MaintenanceRule.priority.desc()).first()
                
                # Calculate next maintenance date if rule exists
                if user_rule:
                    last_maintenance = equipment.last_to_date or datetime.now()
                    next_maintenance = calculate_next_maintenance_date(last_maintenance, user_rule)
                    
                    # Update the equipment's next maintenance date in the database
                    equipment.next_to_date = next_maintenance.date()
                    
                    results.append({
                        "equipment_id": equipment.id,
                        "equipment_type": equipment.type,
                        "next_maintenance_date": next_maintenance.date().isoformat(),
                        "rule_used": "user_specific" if user_rule.user_id else "global",
                        "success": True
                    })
                else:
                    # Use default if no rule exists
                    default_next = (equipment.last_to_date or datetime.now()) + timedelta(days=30)
                    equipment.next_to_date = default_next.date()
                    
                    results.append({
                        "equipment_id": equipment.id,
                        "equipment_type": equipment.type,
                        "next_maintenance_date": default_next.date().isoformat(),
                        "rule_used": "default",
                        "success": True
                    })
            except Exception as equipment_error:
                results.append({
                    "equipment_id": equipment.id,
                    "equipment_type": equipment.type,
                    "error": str(equipment_error),
                    "success": False
                })
        
        db.commit()
        
        return {
            "user_id": current_user.id,
            "total_equipment": len(equipment_list),
            "scheduled_count": len([r for r in results if r["success"]]),
            "failed_count": len([r for r in results if not r["success"]]),
            "results": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scheduling maintenance: {str(e)}")

@router.get("/get-overdue-maintenance", tags=["Maintenance Scheduler"])
async def get_overdue_maintenance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all equipment with overdue maintenance for the current user
    """
    try:
        from datetime import date
        today = date.today()
        
        overdue_equipment = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.next_to_date != None,
            Equipment.next_to_date < today
        ).all()
        
        overdue_list = []
        for equipment in overdue_equipment:
            overdue_days = (today - equipment.next_to_date).days
            overdue_list.append({
                "id": equipment.id,
                "type": equipment.type,
                "brand": equipment.brand,
                "model": equipment.model,
                "overdue_days": overdue_days,
                "next_to_date": equipment.next_to_date.isoformat() if equipment.next_to_date else None,
                "status": equipment.status
            })
        
        return {
            "user_id": current_user.id,
            "overdue_count": len(overdue_list),
            "overdue_equipment": overdue_list
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving overdue maintenance: {str(e)}")

@router.get("/get-upcoming-maintenance", tags=["Maintenance Scheduler"])
async def get_upcoming_maintenance(
    days_ahead: int = 30,  # Default to next 30 days
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all equipment with maintenance due within the specified number of days
    """
    try:
        from datetime import date
        today = date.today()
        future_date = today + timedelta(days=days_ahead)
        
        upcoming_equipment = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.next_to_date != None,
            Equipment.next_to_date >= today,
            Equipment.next_to_date <= future_date
        ).all()
        
        upcoming_list = []
        for equipment in upcoming_equipment:
            days_until = (equipment.next_to_date - today).days
            upcoming_list.append({
                "id": equipment.id,
                "type": equipment.type,
                "brand": equipment.brand,
                "model": equipment.model,
                "days_until": days_until,
                "next_to_date": equipment.next_to_date.isoformat() if equipment.next_to_date else None,
                "status": equipment.status
            })
        
        return {
            "user_id": current_user.id,
            "days_ahead": days_ahead,
            "upcoming_count": len(upcoming_list),
            "upcoming_equipment": upcoming_list
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving upcoming maintenance: {str(e)}")