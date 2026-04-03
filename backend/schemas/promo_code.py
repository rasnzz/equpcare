from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional

class PromoCodeBase(BaseModel):
    code: str
    valid_until: Optional[date] = None
    max_uses: Optional[int] = None
    is_active: bool = True
    duration_days: Optional[int] = None  # None for permanent access

class PromoCodeCreate(PromoCodeBase):
    pass

class PromoCodeUpdate(BaseModel):
    valid_until: Optional[date] = None
    max_uses: Optional[int] = None
    is_active: Optional[bool] = None

class PromoCodeResponse(PromoCodeBase):
    id: int
    used_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class PromoCodeRedeem(BaseModel):
    code: str