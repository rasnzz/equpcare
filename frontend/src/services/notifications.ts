// Commenting out toast import temporarily as it may not be available in all environments
// import { toast } from 'react-toastify';

/**
 * Notification service for the EquipCare application
 */

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: Date;
  read: boolean;
}

class NotificationService {
  private notifications: Notification[] = [];
  
  /**
   * Add a new notification
   */
  addNotification(title: string, message: string, type: Notification['type'] = 'info'): void {
    const notification: Notification = {
      id: Date.now(),
      title,
      message,
      type,
      timestamp: new Date(),
      read: false
    };
    
    this.notifications.push(notification);
    
    // Show toast notification based on type (only if toast is available)
    // For now, just log to console as fallback
    switch(type) {
      case 'success':
        console.log(`Success: ${title}: ${message}`);
        break;
      case 'error':
        console.error(`Error: ${title}: ${message}`);
        break;
      case 'warning':
        console.warn(`Warning: ${title}: ${message}`);
        break;
      default:
        console.info(`Info: ${title}: ${message}`);
        break;
    }
  }
  
  /**
   * Get all notifications
   */
  getNotifications(): Notification[] {
    return [...this.notifications];
  }
  
  /**
   * Mark a notification as read
   */
  markAsRead(id: number): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
    }
  }
  
  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    this.notifications.forEach(notification => {
      notification.read = true;
    });
  }
  
  /**
   * Clear a notification
   */
  clearNotification(id: number): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }
  
  /**
   * Clear all notifications
   */
  clearAllNotifications(): void {
    this.notifications = [];
  }
  
  /**
   * Get unread notification count
   */
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }
  
  /**
   * Check if there are any overdue maintenance tasks
   */
  checkOverdueMaintenance(totalCount: number, overdueCount: number): void {
    if (overdueCount > 0) {
      const plural = overdueCount === 1 ? 'maintenance task' : 'maintenance tasks';
      this.addNotification(
        'Maintenance Alert',
        `You have ${overdueCount} ${plural} overdue. Please schedule maintenance soon.`,
        'warning'
      );
    } else if (totalCount > 0) {
      this.addNotification(
        'Maintenance Status',
        'All maintenance tasks are up to date.',
        'success'
      );
    }
  }
  
  /**
   * Check for upcoming maintenance tasks in the next 7 days
   */
  checkUpcomingMaintenance(upcomingCount: number): void {
    if (upcomingCount > 0) {
      const plural = upcomingCount === 1 ? 'is' : 'are';
      this.addNotification(
        'Upcoming Maintenance',
        `You have ${upcomingCount} maintenance task${plural} coming up soon.`,
        'info'
      );
    }
  }
}

export const notificationService = new NotificationService();