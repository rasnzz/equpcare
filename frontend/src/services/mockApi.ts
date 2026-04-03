// Mock API service for when backend is not available
// This simulates the API responses for demonstration

let mockEquipment = [
  {
    id: 1,
    user_id: 1,
    type: 'Compressor',
    brand: 'ABC',
    model: 'XYZ-123',
    serial: 'SER123456',
    last_to_date: '2026-02-15',
    next_to_date: '2026-04-15',
    status: 'active',
    location: 'Workshop A',
    responsible_person: 'John Doe',
    notes: 'Regular maintenance required',
    created_at: '2026-01-15',
    updated_at: '2026-03-01'
  },
  {
    id: 2,
    user_id: 1,
    type: 'Drill',
    brand: 'DEF',
    model: 'XP-450',
    serial: 'SER789012',
    last_to_date: '2026-03-10',
    next_to_date: '2026-03-30',
    status: 'active',
    location: 'Site 1',
    responsible_person: 'Jane Smith',
    notes: 'High usage equipment',
    created_at: '2026-02-20',
    updated_at: '2026-03-10'
  },
  {
    id: 3,
    user_id: 1,
    type: 'Generator',
    brand: 'GHI',
    model: 'GH-789',
    serial: 'SER345678',
    last_to_date: '2026-01-05',
    next_to_date: '2026-03-20',
    status: 'repair',
    location: 'Storage',
    responsible_person: 'Bob Johnson',
    notes: 'Under repair, do not use',
    created_at: '2026-01-10',
    updated_at: '2026-03-05'
  }
];

let nextId = 4;

export const getDashboardStats = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        total_equipment: mockEquipment.length,
        scheduled_maintenance: mockEquipment.filter(e => e.next_to_date && new Date(e.next_to_date) > new Date()).length,
        overdue_maintenance: mockEquipment.filter(e => e.next_to_date && new Date(e.next_to_date) < new Date() && e.status !== 'repair').length,
        completed_maintenance: 8
      });
    }, 300);
  });
};

export const getEquipment = async (searchTerm?: string) => {
  return new Promise(resolve => {
    setTimeout(() => {
      let result = [...mockEquipment];
      if (searchTerm) {
        result = result.filter(item =>
          item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.model.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      resolve(result);
    }, 300);
  });
};

export const getEquipmentById = async (id: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const item = mockEquipment.find(e => e.id === id);
      resolve(item);
    }, 300);
  });
};

export const createEquipment = async (data: any) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const newEquipment = {
        ...data,
        id: nextId++,
        user_id: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      mockEquipment.push(newEquipment);
      resolve(newEquipment);
    }, 300);
  });
};

export const updateEquipment = async (data: any) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const { id, ...updatedData } = data;
      const index = mockEquipment.findIndex(e => e.id === id);
      if (index !== -1) {
        mockEquipment[index] = {
          ...mockEquipment[index],
          ...updatedData,
          updated_at: new Date().toISOString()
        };
        resolve(mockEquipment[index]);
      } else {
        throw new Error('Equipment not found');
      }
    }, 300);
  });
};

export const deleteEquipment = async (id: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      mockEquipment = mockEquipment.filter(e => e.id !== id);
      resolve({ success: true });
    }, 300);
  });
};

export const login = async (username: string, password: string) => {
  return new Promise(resolve => {
    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') {
        resolve({
          access_token: 'mock_token_abc123',
          token_type: 'bearer',
          user: { id: 1, username: 'admin', role: 'admin' }
        });
      } else {
        throw new Error('Invalid credentials');
      }
    }, 300);
  });
};

export const register = async (userData: any) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ id: 2, ...userData });
    }, 300);
  });
};

export const getCurrentUser = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ id: 1, username: 'admin', role: 'admin' });
    }, 300);
  });
};

// Admin APIs
export const getAllUsers = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        { id: 1, username: 'admin', email: 'admin@example.com', full_name: 'Admin User', role: 'admin', is_active: true, access_expires_at: null, created_at: '2026-01-01T00:00:00', updated_at: null },
        { id: 2, username: 'user1', email: 'user1@example.com', full_name: 'User One', role: 'client', is_active: true, access_expires_at: null, created_at: '2026-01-02T00:00:00', updated_at: null },
        { id: 3, username: 'user2', email: 'user2@example.com', full_name: 'User Two', role: 'client', is_active: false, access_expires_at: '2026-05-01T00:00:00', created_at: '2026-01-03T00:00:00', updated_at: null }
      ]);
    }, 300);
  });
};

export const toggleUserActiveStatus = async (userId: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: userId,
        username: `user${userId}`,
        is_active: true,
        message: 'User status updated successfully'
      });
    }, 300);
  });
};

export const grantUserAccess = async (userId: number, days: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: userId,
        username: `user${userId}`,
        access_expires_at: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
        message: `Added ${days} days access to user`
      });
    }, 300);
  });
};

export const getUserEquipment = async (userId: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        user_id: userId,
        username: `user${userId}`,
        equipment_count: mockEquipment.length,
        equipment: mockEquipment.filter(eq => eq.user_id === userId)
      });
    }, 300);
  });
};

export const getSystemStats = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        total_users: 15,
        active_users: 12,
        expired_access_users: 3,
        total_equipment: mockEquipment.length,
        total_promo_codes: 5,
        active_promo_codes: 3,
        recently_created_users: 2,
        generated_at: new Date().toISOString()
      });
    }, 300);
  });
};

// Maintenance Rules APIs
export const getMaintenanceRules = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          user_id: 1,
          equipment_type: 'Compressor',
          interval_days: 30,
          interval_hours: null,
          priority: 1,
          is_global: false,
          created_at: '2026-01-01T00:00:00',
          updated_at: null
        },
        {
          id: 2,
          user_id: null,
          equipment_type: 'Generator',
          interval_days: 90,
          interval_hours: null,
          priority: 2,
          is_global: true,
          created_at: '2026-01-02T00:00:00',
          updated_at: null
        }
      ]);
    }, 300);
  });
};

export const createMaintenanceRule = async (data: any) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: nextId++,
        ...data,
        created_at: new Date().toISOString(),
        updated_at: null,
      });
    }, 300);
  });
};

export const updateMaintenanceRule = async (ruleId: number, data: any) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: ruleId,
        ...data,
        updated_at: new Date().toISOString(),
      });
    }, 300);
  });
};

export const deleteMaintenanceRule = async (ruleId: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ message: 'Maintenance rule deleted successfully' });
    }, 300);
  });
};

// Maintenance Scheduler APIs
export const calculateNextMaintenance = async (equipmentId: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        equipment_id: equipmentId,
        equipment_type: 'Compressor',
        next_maintenance_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        rule_used: 'default',
        calculated_based_on: 'default_30_days'
      });
    }, 300);
  });
};

export const scheduleAllMaintenance = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        user_id: 1,
        total_equipment: mockEquipment.length,
        scheduled_count: mockEquipment.length,
        failed_count: 0,
        results: mockEquipment.map(eq => ({
          equipment_id: eq.id,
          equipment_type: eq.type,
          next_maintenance_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          rule_used: 'default',
          success: true
        }))
      });
    }, 300);
  });
};

export const getOverdueMaintenance = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      const overdueEquipment = mockEquipment.filter(e => 
        e.next_to_date && new Date(e.next_to_date) < new Date()
      );
      
      resolve({
        user_id: 1,
        overdue_count: overdueEquipment.length,
        overdue_equipment: overdueEquipment.map(eq => ({
          id: eq.id,
          type: eq.type,
          brand: eq.brand,
          model: eq.model,
          overdue_days: Math.floor((new Date().getTime() - new Date(eq.next_to_date!).getTime()) / (1000 * 60 * 60 * 24)),
          next_to_date: eq.next_to_date,
          status: eq.status
        }))
      });
    }, 300);
  });
};

export const getUpcomingMaintenance = async (days_ahead: number = 30) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days_ahead);
      
        const upcomingEquipment = mockEquipment.filter(e => 
          e.next_to_date && new Date(e.next_to_date) >= new Date() && new Date(e.next_to_date) <= futureDate
        );
        
        resolve({
          user_id: 1,
          days_ahead,
          upcoming_count: upcomingEquipment.length,
          upcoming_equipment: upcomingEquipment.map(eq => {
            const daysUntil = Math.ceil((new Date(eq.next_to_date!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            return {
              id: eq.id,
              type: eq.type,
              brand: eq.brand,
              model: eq.model,
              daysUntil,
              next_to_date: eq.next_to_date,
              status: eq.status
            };
          })
        });
    }, 300);
  });
};

// Notifications APIs
export const getNotifications = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        user_id: 1,
        unread_count: 2,
        total_count: 5,
        notifications: [
          {
            id: 1,
            user_id: 1,
            equipment_id: 1,
            type: 'maintenance_overdue',
            title: 'Compressor Maintenance Overdue',
            message: 'Maintenance for Compressor (ABC XYZ-123) was due on 2026-04-15. Please schedule maintenance as soon.',
            is_read: false,
            sent_at: new Date().toISOString(),
            scheduled_for: null,
            severity: 'high'
          },
          {
            id: 2,
            user_id: 1,
            equipment_id: 2,
            type: 'maintenance_soon',
            title: 'Drill Maintenance Due Soon',
            message: 'Maintenance for Drill (DEF XP-450) is due in 15 days on 2026-03-30.',
            is_read: false,
            sent_at: new Date().toISOString(),
            scheduled_for: null,
            severity: 'medium'
          }
        ]
      });
    }, 300);
  });
};

export const getUnreadNotifications = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        user_id: 1,
        count: 2,
        notifications: [
          {
            id: 1,
            user_id: 1,
            equipment_id: 1,
            type: 'maintenance_overdue',
            title: 'Compressor Maintenance Overdue',
            message: 'Maintenance for Compressor (ABC XYZ-123) was due on 2026-04-15. Please schedule maintenance as soon.',
            is_read: false,
            sent_at: new Date().toISOString(),
            scheduled_for: null,
            severity: 'high'
          }
        ]
      });
    }, 300);
  });
};

export const markNotificationAsRead = async (notificationId: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: notificationId,
        is_read: true,
        message: 'Notification marked as read'
      });
    }, 300);
  });
};

export const markAllNotificationsAsRead = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        message: 'All notifications marked as read'
      });
    }, 300);
  });
};

export const getMaintenanceAlerts = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        user_id: 1,
        alert_count: 2,
        alerts: [
          {
            id: 'overdue-1',
            type: 'maintenance_overdue',
            title: 'Compressor Maintenance Overdue',
            message: 'Maintenance for Compressor (ABC XYZ-123) was due on 2026-04-15. Please schedule maintenance as soon.',
            severity: 'high',
            equipment_id: 1,
            due_date: '2026-04-15'
          },
          {
            id: 'upcoming-2',
            type: 'maintenance_due_soon',
            title: 'Drill Maintenance Due Soon',
            message: 'Maintenance for Drill (DEF XP-450) is due in 15 days on 2026-03-30.',
            severity: 'medium',
            equipment_id: 2,
            due_date: '2026-03-30'
          }
        ]
      });
    }, 300);
  });
};