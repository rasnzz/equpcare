from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MaintenanceRuleBase(BaseModel):
    equipment_type: str
    interval_days: Optional[int] = None
    interval_hours: Optional[int] = None
    priority: int = 0
    is_global: bool = False

class MaintenanceRuleCreate(MaintenanceRuleBase):
    user_id: Optional[int] = None  # If None, it's a global rule

class MaintenanceRuleUpdate(BaseModel):
    equipment_type: Optional[str] = None
    interval_days: Optional[int] = None
    interval_hours: Optional[int] = None
    priority: Optional[int] = None
    is_global: Optional[bool] = None

class MaintenanceRuleOut(MaintenanceRuleBase):
    id: int
    user_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True