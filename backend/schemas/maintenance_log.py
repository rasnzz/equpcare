from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MaintenanceLogBase(BaseModel):
    equipment_id: int
    performed_by: int
    performed_at: datetime  # Using datetime to ensure consistency
    notes: Optional[str] = None
    cost: Optional[int] = None

class MaintenanceLogCreate(MaintenanceLogBase):
    pass

class MaintenanceLogUpdate(BaseModel):
    performed_at: Optional[datetime] = None
    notes: Optional[str] = None
    cost: Optional[int] = None

class MaintenanceLogResponse(MaintenanceLogBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True