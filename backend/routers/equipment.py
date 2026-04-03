from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import csv
from io import StringIO

from schemas import equipment as equipment_schema
from models.equipment import Equipment
from config.database import get_db
from services.auth import get_current_user, get_current_active_user
from models.user import User

router = APIRouter()

@router.post("/", response_model=equipment_schema.EquipmentResponse)
def create_equipment(
    equipment: equipment_schema.EquipmentCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Only allow creating equipment for the current user
    db_equipment = Equipment(**equipment.dict(), user_id=current_user.id)
    db.add(db_equipment)
    db.commit()
    db.refresh(db_equipment)
    return db_equipment

@router.get("/{equipment_id}", response_model=equipment_schema.EquipmentResponse)
def get_equipment(
    equipment_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    # Check if user owns this equipment
    if equipment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to access this equipment")
        
    return equipment

@router.put("/{equipment_id}", response_model=equipment_schema.EquipmentResponse)
def update_equipment(
    equipment_id: int,
    equipment_update: equipment_schema.EquipmentUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    # Check if user owns this equipment
    if equipment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this equipment")
    
    # Update only provided fields
    update_data = equipment_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(equipment, field, value)
    
    db.commit()
    db.refresh(equipment)
    return equipment

@router.delete("/{equipment_id}")
def delete_equipment(
    equipment_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    # Check if user owns this equipment
    if equipment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this equipment")
    
    db.delete(equipment)
    db.commit()
    return {"message": "Equipment deleted successfully"}

@router.get("/", response_model=List[equipment_schema.EquipmentResponse])
def get_user_equipment(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    # Regular users can only see their own equipment
    if current_user.role == "admin":
        equipment_list = db.query(Equipment).offset(skip).limit(limit).all()
    else:
        equipment_list = db.query(Equipment).filter(Equipment.user_id == current_user.id).offset(skip).limit(limit).all()
    
    return equipment_list