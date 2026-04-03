from sqlalchemy import Column, Integer, String, DateTime, Boolean, Date, ForeignKey
from sqlalchemy.sql import func
from config.database import Base

class PromoCode(Base):
    __tablename__ = "promo_codes"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True, nullable=False)  # The actual promo code
    valid_until = Column(Date, nullable=True)  # Expiration date
    max_uses = Column(Integer, nullable=True)  # Max number of uses (None for unlimited)
    used_count = Column(Integer, default=0)  # How many times it's been used
    is_active = Column(Boolean, default=True)  # Whether the code is active
    duration_days = Column(Integer, nullable=True)  # Days of access (None for permanent)
    created_by = Column(Integer, nullable=True)  # Admin who created it (just store ID, no FK constraint to avoid circular dependency)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<PromoCode(code='{self.code}', is_active={self.is_active})>"