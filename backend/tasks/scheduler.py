import time
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

# Import the background task function
from routers.notifications import check_maintenance_alerts_background_task

class TaskScheduler:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.setup_jobs()
    
    def setup_jobs(self):
        # Job to check maintenance alerts every hour
        self.scheduler.add_job(
            func=check_maintenance_alerts_background_task,
            trigger=CronTrigger(minute=0),  # Run every hour at minute 0
            id='check_maintenance_alerts',
            name='Check maintenance alerts hourly',
            replace_existing=True
        )
        
        # Job to send daily reminders at 9 AM
        self.scheduler.add_job(
            func=self.send_daily_reminders,
            trigger=CronTrigger(hour=9, minute=0),  # Run daily at 9:00 AM
            id='send_daily_reminders',
            name='Send daily maintenance reminders',
            replace_existing=True
        )
        
        # Job to cleanup old notifications weekly
        self.scheduler.add_job(
            func=self.cleanup_old_notifications,
            trigger=CronTrigger(day_of_week=0, hour=2, minute=0),  # Run Sunday at 2:00 AM
            id='cleanup_old_notifications',
            name='Cleanup old notifications weekly',
            replace_existing=True
        )
    
    def send_daily_reminders(self):
        """
        Send daily reminders to users about upcoming and overdue maintenance
        """
        print(f"[{datetime.now()}] Running daily reminder task...")
        # Execute the maintenance alert check
        check_maintenance_alerts_background_task()
    
    def cleanup_old_notifications(self):
        """
        Cleanup notifications older than 30 days
        """
        print(f"[{datetime.now()}] Running cleanup task...")
        from config.database import SessionLocal
        from models.notification import Notification
        from datetime import datetime
        
        db = SessionLocal()
        try:
            # Delete notifications older than 30 days
            cutoff_date = datetime.utcnow() - timedelta(days=30)
            deleted_count = db.query(Notification).filter(
                Notification.sent_at < cutoff_date
            ).delete()
            
            db.commit()
            print(f"Cleaned up {deleted_count} old notifications")
        except Exception as e:
            print(f"Error cleaning up notifications: {e}")
            db.rollback()
        finally:
            db.close()
    
    def start(self):
        """
        Start the scheduler
        """
        if not self.scheduler.running:
            self.scheduler.start()
            print(f"[{datetime.now()}] Task scheduler started")
    
    def shutdown(self):
        """
        Shutdown the scheduler
        """
        self.scheduler.shutdown()
        print(f"[{datetime.now()}] Task scheduler shut down")


# Global scheduler instance
scheduler = TaskScheduler()

def start_scheduler():
    """
    Function to start the scheduler
    """
    scheduler.start()

def shutdown_scheduler():
    """
    Function to shutdown the scheduler
    """
    scheduler.shutdown()