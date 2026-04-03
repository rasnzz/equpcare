from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional

class EquipmentBase(BaseModel):
    type: str
    brand: str
    model: str
    serial: Optional[str] = None
    last_to_date: Optional[date] = None
    next_to_date: Optional[date] = None
    status: str = "active"  # active, repair, retired
    location: Optional[str] = None
    responsible_person: Optional[str] = None
    notes: Optional[str] = None

class EquipmentCreate(EquipmentBase):
    pass

class EquipmentUpdate(BaseModel):
    type: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    serial: Optional[str] = None
    last_to_date: Optional[date] = None
    next_to_date: Optional[date] = None
    status: Optional[str] = None
    location: Optional[str] = None
    responsible_person: Optional[str] = None
    notes: Optional[str] = None

from datetime import datetime

class EquipmentResponse(EquipmentBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True