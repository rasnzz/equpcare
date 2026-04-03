from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List

from models.user import User
from models.equipment import Equipment
from models.notification import Notification
from config.database import get_db
from services.auth import get_current_active_user

router = APIRouter()

@router.get("/", tags=["Notifications"])
async def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all notifications for the current user
    """
    try:
        notifications = db.query(Notification).filter(
            Notification.user_id == current_user.id
        ).order_by(Notification.sent_at.desc()).all()
        
        return {
            "user_id": current_user.id,
            "unread_count": sum(1 for n in notifications if not n.is_read),
            "total_count": len(notifications),
            "notifications": notifications
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/unread", tags=["Notifications"])
async def get_unread_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all unread notifications for the current user
    """
    try:
        notifications = db.query(Notification).filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        ).order_by(Notification.sent_at.desc()).all()
        
        return {
            "user_id": current_user.id,
            "count": len(notifications),
            "notifications": notifications
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{notification_id}/mark-read", tags=["Notifications"])
async def mark_notification_as_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Mark a specific notification as read
    """
    try:
        notification = db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        ).first()
        
        if not notification:
            raise HTTPException(status_code=404, detail="Notification not found")
        
        notification.is_read = True
        db.commit()
        db.refresh(notification)
        
        return {
            "id": notification.id,
            "is_read": notification.is_read,
            "message": "Notification marked as read"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/mark-all-read", tags=["Notifications"])
async def mark_all_notifications_as_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Mark all notifications as read for the current user
    """
    try:
        db.query(Notification).filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        ).update({
            Notification.is_read: True
        })
        
        db.commit()
        
        return {
            "message": "All notifications marked as read"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{notification_id}", tags=["Notifications"])
async def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Delete a specific notification
    """
    try:
        notification = db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        ).first()
        
        if not notification:
            raise HTTPException(status_code=404, detail="Notification not found")
        
        db.delete(notification)
        db.commit()
        
        return {
            "message": "Notification deleted successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/maintenance-alerts", tags=["Notifications"])
async def get_maintenance_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get maintenance-related alerts for the current user's equipment
    """
    try:
        # Get all equipment for current user
        equipment_list = db.query(Equipment).filter(
            Equipment.user_id == current_user.id
        ).all()
        
        alerts = []
        today = datetime.now().date()
        
        for equipment in equipment_list:
            # Check for overdue maintenance
            if equipment.next_to_date and equipment.next_to_date < today:
                alerts.append({
                    "id": f"overdue-{equipment.id}",
                    "type": "maintenance_overdue",
                    "title": f"{equipment.type} Maintenance Overdue",
                    "message": f"Maintenance for {equipment.type} ({equipment.brand} {equipment.model}) was due on {equipment.next_to_date}. Please schedule maintenance as soon.",
                    "severity": "high",
                    "equipment_id": equipment.id,
                    "due_date": equipment.next_to_date.isoformat() if equipment.next_to_date else None
                })
            
            # Check for upcoming maintenance (within 7 days)
            elif equipment.next_to_date:
                days_until = (equipment.next_to_date - today).days
                if 0 <= days_until <= 7:  # Due within 7 days
                    alert_type = "maintenance_due_soon" if days_until <= 2 else "maintenance_scheduled"
                    severity = "high" if days_until <= 2 else "medium"
                    
                    alerts.append({
                        "id": f"upcoming-{equipment.id}",
                        "type": alert_type,
                        "title": f"{equipment.type} Maintenance Due Soon",
                        "message": f"Maintenance for {equipment.type} ({equipment.brand} {equipment.model}) is due in {days_until} days on {equipment.next_to_date}.",
                        "severity": severity,
                        "equipment_id": equipment.id,
                        "due_date": equipment.next_to_date.isoformat() if equipment.next_to_date else None
                    })
        
        return {
            "user_id": current_user.id,
            "alert_count": len(alerts),
            "alerts": alerts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Background task to periodically check for maintenance alerts
def check_maintenance_alerts_background_task():
    """
    Background task to check for maintenance alerts and create notifications
    This would normally be called by a scheduler/cron job
    """
    from config.database import SessionLocal
    
    db = SessionLocal()
    
    try:
        # Get all users
        users = db.query(User).filter(User.is_active == True).all()
        
        for user in users:
            # Get all equipment for user
            equipment_list = db.query(Equipment).filter(
                Equipment.user_id == user.id
            ).all()
            
            today = datetime.now().date()
            
            for equipment in equipment_list:
                # Create notification if maintenance is overdue
                if equipment.next_to_date and equipment.next_to_date < today:
                    # Check if notification already exists to avoid spam
                    existing_notif = db.query(Notification).filter(
                        Notification.user_id == user.id,
                        Notification.equipment_id == equipment.id,
                        Notification.type == "maintenance_overdue",
                        Notification.is_read == False
                    ).first()
                    
                    if not existing_notif:
                        overdue_notif = Notification(
                            user_id=user.id,
                            equipment_id=equipment.id,
                            title=f"{equipment.type} Maintenance Overdue",
                            message=f"Maintenance for {equipment.type} ({equipment.brand} {equipment.model}) was due on {equipment.next_to_date}. Please schedule maintenance as soon.",
                            type="maintenance_overdue",
                        )
                        db.add(overdue_notif)
                    
                # Create notification if maintenance is due soon (within 7 days)
                elif equipment.next_to_date:
                    days_until = (equipment.next_to_date - today).days
                    if 0 <= days_until <= 7:
                        # Check if notification already exists
                        existing_notif = db.query(Notification).filter(
                            Notification.user_id == user.id,
                            Notification.equipment_id == equipment.id,
                            Notification.type == "maintenance_soon",
                            Notification.is_read == False
                        ).first()
                        
                        if not existing_notif:
                            alert_type = "maintenance_urgent" if days_until <= 2 else "maintenance_soon"
                            severity = "high" if days_until <= 2 else "medium"
                            
                            soon_notif = Notification(
                                user_id=user.id,
                                equipment_id=equipment.id,
                                title=f"{equipment.type} Maintenance Due Soon",
                                message=f"Maintenance for {equipment.type} ({equipment.brand} {equipment.model}) is due in {days_until} days on {equipment.next_to_date}.",
                                type=alert_type,
                            )
                            db.add(soon_notif)
        
        db.commit()
        print(f"Maintenance alert check completed for {len(users)} users")
        
    except Exception as e:
        print(f"Error in maintenance alert background task: {e}")
        db.rollback()
    finally:
        db.close()