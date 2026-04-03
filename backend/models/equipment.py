from sqlalchemy import Column, Integer, String, DateTime, Date, Text, ForeignKey
from sqlalchemy.sql import func
from config.database import Base

class Equipment(Base):
    __tablename__ = "equipment"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # Link to owner
    type = Column(String, nullable=False)  # Type of equipment
    brand = Column(String, nullable=False)  # Brand/manufacturer
    model = Column(String, nullable=False)  # Model number
    serial = Column(String, nullable=True)  # Serial number
    last_to_date = Column(Date, nullable=True)  # Last maintenance date
    next_to_date = Column(Date, nullable=True)  # Next scheduled maintenance
    status = Column(String, default="active")  # active, repair, retired
    location = Column(String, nullable=True)  # Workshop, object, etc
    responsible_person = Column(String, nullable=True)  # Person in charge
    notes = Column(Text, nullable=True)  # Additional notes
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Equipment(id={self.id}, type='{self.type}', model='{self.model}')>"