from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.sql import func
from config.database import Base

class UserPromoUsage(Base):
    __tablename__ = "user_promo_usage"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # User who used the promo code
    promo_code_id = Column(Integer, ForeignKey("promo_codes.id"), nullable=False)  # Promo code that was used
    used_at = Column(DateTime(timezone=True), server_default=func.now())  # When the code was used
    
    def __repr__(self):
        return f"<UserPromoUsage(user_id={self.user_id}, promo_code_id={self.promo_code_id})>"