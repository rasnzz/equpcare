from sqlalchemy import Column, Integer, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from config.database import Base

class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id"), nullable=False)  # Equipment being maintained
    performed_by = Column(Integer, ForeignKey("users.id"), nullable=False)  # User who performed the maintenance
    performed_at = Column(DateTime, nullable=False, default=func.now())  # When maintenance was performed
    notes = Column(Text, nullable=True)  # Additional notes about the maintenance
    cost = Column(Integer, nullable=True)  # Cost of maintenance (in cents/kopeks for precision)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<MaintenanceLog(id={self.id}, equipment_id={self.equipment_id}, performed_at='{self.performed_at}')>"