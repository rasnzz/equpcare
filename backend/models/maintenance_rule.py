from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from config.database import Base

class MaintenanceRule(Base):
    __tablename__ = "to_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # NULL for global rules
    equipment_type = Column(String, nullable=False)  # Type of equipment this rule applies to
    interval_days = Column(Integer, nullable=True)  # Interval in days (NULL if using hours)
    interval_hours = Column(Integer, nullable=True)  # Interval in hours (NULL if using days)
    priority = Column(Integer, default=0)  # Priority for rule selection (higher number = higher priority)
    is_global = Column(Boolean, default=False)  # Whether this is a global rule
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<MaintenanceRule(id={self.id}, equipment_type='{self.equipment_type}', interval_days={self.interval_days})>"