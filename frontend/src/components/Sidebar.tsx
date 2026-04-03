import React from 'react';
import { HomeIcon, ChipIcon, UserGroupIcon, CalendarIcon, UserIcon } from '@heroicons/react/outline';
import { useAuthStore } from '../stores/authStore';
import { Link, useLocation } from 'react-router-dom';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  showForAdmin?: boolean;
}

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user } = useAuthStore();
  const location = useLocation();

  const navigation: NavigationItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
    { name: 'Equipment', href: '/equipment', icon: ChipIcon },
    { name: 'Maintenance Rules', href: '/maintenance-rules', icon: CalendarIcon },
  ];

  // Add profile page for all users
  navigation.push({ 
    name: 'Profile', 
    href: '/profile', 
    icon: UserIcon,
  });

  // Add admin panel for admin users
  if (user?.role === 'admin') {
    navigation.push({ 
      name: 'Admin Panel', 
      href: '/admin', 
      icon: UserGroupIcon,
      showForAdmin: true 
    });
  }

  return (
    <div>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-indigo-700 pt-5 pb-4 flex flex-col transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex items-center flex-shrink-0 px-4">
          <h1 className="text-white text-xl font-bold">EquipCare</h1>
        </div>
        <div className="mt-5 flex-1 h-0 overflow-y-auto">
          <nav className="px-2 space-y-1">
            {navigation
              .filter(item => {
                // Show admin-only items only to admins
                if (item.showForAdmin) {
                  return user?.role === 'admin';
                }
                return true;
              })
              .map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`${isActive 
                        ? 'bg-indigo-800 text-white' 
                        : 'text-indigo-100 hover:bg-indigo-600 hover:text-white'
                      } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon
                      className={`${isActive ? 'text-white' : 'text-indigo-300 group-hover:text-white'} mr-3 h-6 w-6`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
          </nav>
        </div>
        <div className="flex-shrink-0 flex items-center px-4">
          <div className="text-white text-sm font-medium">
            {user?.username || 'Guest'} ({user?.role || 'guest'})
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;