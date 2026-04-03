from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any
from datetime import datetime, timedelta, date

from models.user import User
from models.equipment import Equipment
from models.maintenance_log import MaintenanceLog
from models.maintenance_rule import MaintenanceRule
from config.database import get_db
from services.auth import get_current_active_user

router = APIRouter()

@router.get("/stats", tags=["Dashboard"])
async def get_dashboard_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """
    Get dashboard statistics for the current user
    """
    try:
        # Count total equipment for current user
        total_equipment = db.query(Equipment).filter(Equipment.user_id == current_user.id).count()
        
        # Get equipment IDs owned by current user
        equipment_ids = [eq.id for eq in db.query(Equipment).filter(Equipment.user_id == current_user.id).all()]
        
        # Convert to tuple for use in IN clause
        equipment_ids_tuple = tuple(equipment_ids) if equipment_ids else (None,)
        
        # Count overdue maintenance (where next maintenance date is in the past)
        today = date.today()
        
        # Count equipment with next maintenance date in the past (overdue)
        overdue_maintenance = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.next_to_date != None,
            Equipment.next_to_date < today
        ).count()
        
        # Count scheduled maintenance (where maintenance is planned for future)
        scheduled_maintenance = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.next_to_date != None,
            Equipment.next_to_date >= today
        ).count()
        
        # Count completed maintenance this month
        start_of_month = date(today.year, today.month, 1)
        # Check maintenance logs for completed maintenance this month
        completed_maintenance = db.query(MaintenanceLog).filter(
            MaintenanceLog.equipment_id.in_(equipment_ids_tuple),
            MaintenanceLog.performed_at >= datetime.combine(start_of_month, datetime.min.time()),
            MaintenanceLog.created_at != None  # Assuming completed if logged
        ).count()
        
        # Additional metrics
        # Count equipment in different statuses
        active_equipment = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.status == 'active'
        ).count()
        
        repair_equipment = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.status == 'repair'
        ).count()
        
        retired_equipment = db.query(Equipment).filter(
            Equipment.user_id == current_user.id,
            Equipment.status == 'retired'
        ).count()
        
        return {
            "total_equipment": total_equipment,
            "active_equipment": active_equipment,
            "repair_equipment": repair_equipment,
            "retired_equipment": retired_equipment,
            "scheduled_maintenance": scheduled_maintenance,
            "overdue_maintenance": overdue_maintenance,
            "completed_maintenance": completed_maintenance,
            "user_role": current_user.role,
            "user_full_name": current_user.full_name
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving dashboard stats: {str(e)}")