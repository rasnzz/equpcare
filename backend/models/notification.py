from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from config.database import Base

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # User to notify
    equipment_id = Column(Integer, ForeignKey("equipment.id"), nullable=True)  # Equipment related to notification
    type = Column(String, nullable=False)  # upcoming_overdue, overdue_daily, access_expired, etc.
    title = Column(String, nullable=False)  # Notification title
    message = Column(String, nullable=False)  # Notification message
    is_read = Column(Boolean, default=False)  # Whether the user has seen the notification
    sent_at = Column(DateTime(timezone=True), server_default=func.now())
    scheduled_for = Column(DateTime, nullable=True)  # When this notification was scheduled
    
    def __repr__(self):
        return f"<Notification(id={self.id}, type='{self.type}', user_id={self.user_id}, is_read={self.is_read})>"