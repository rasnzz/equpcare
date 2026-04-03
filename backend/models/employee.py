from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from config.database import Base

class Employee(Base):
    __tablename__ = "employees"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # Owner of the employee records
    name = Column(String, nullable=False)  # Employee name
    phone = Column(String, nullable=True)  # Phone number
    email = Column(String, nullable=True)  # Email address
    position = Column(String, nullable=True)  # Job position
    notes = Column(Text, nullable=True)  # Additional notes
    is_active = Column(Boolean, default=True)  # Whether the employee is active
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Employee(id={self.id}, name='{self.name}', user_id={self.user_id})>"