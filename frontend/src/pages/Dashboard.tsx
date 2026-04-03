import React from 'react';
import { Card } from '../components/Card';
import { ChartBarIcon, ClockIcon, ExclamationIcon, CheckCircleIcon } from '@heroicons/react/outline';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../services/api';

interface DashboardStats {
  total_equipment: number;
  active_equipment: number;
  repair_equipment: number;
  retired_equipment: number;
  scheduled_maintenance: number;
  overdue_maintenance: number;
  completed_maintenance: number;
  user_role: string;
  user_full_name: string;
}

const Dashboard: React.FC = () => {
  const { data: stats, isLoading, error, refetch } = useQuery<DashboardStats>(
    ['dashboard-stats'], 
    getDashboardStats, 
    {
      retry: 1,
      refetchOnWindowFocus: false,
    }
  );

  if (isLoading) {
    return (
      <div className="pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Loading...
                          </dt>
                          <dd className="flex items-baseline">
                            <div className="text-2xl font-semibold text-gray-900">
                              ...
                            </div>
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading dashboard</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>Unable to load dashboard data. Please check your connection and try again.</p>
                </div>
                <div className="mt-4">
                  <button
                    onClick={() => refetch()}
                    className="inline-flex items-center rounded-md border border-transparent bg-red-100 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Equipment',
      value: stats?.total_equipment || 0,
      icon: ChartBarIcon,
      change: '+5%',
      changeType: 'positive',
    },
    {
      name: 'Active Equipment',
      value: stats?.active_equipment || 0,
      icon: ChartBarIcon,
      change: '+2%',
      changeType: 'positive',
    },
    {
      name: 'Scheduled Maintenance',
      value: stats?.scheduled_maintenance || 0,
      icon: ClockIcon,
      change: '+12%',
      changeType: 'positive',
    },
    {
      name: 'Overdue Maintenance',
      value: stats?.overdue_maintenance || 0,
      icon: ExclamationIcon,
      change: stats?.overdue_maintenance && stats.overdue_maintenance > 0 ? '+3%' : '-3%',
      changeType: stats?.overdue_maintenance && stats.overdue_maintenance > 0 ? 'negative' : 'positive',
    },
  ];

  return (
    <div className="pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Welcome back, {stats?.user_full_name || 'User'}! Here's your equipment maintenance overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card 
              key={stat.name} 
              title={stat.name} 
              value={stat.value.toString()} 
              icon={stat.icon} 
            />
          ))}
        </div>

        {/* Recent Activity and Upcoming Maintenances */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {stats && stats.total_equipment === 0 ? (
                <div className="px-4 py-12 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No equipment yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Get started by adding your first equipment.
                  </p>
                  <div className="mt-6">
                    <a
                      href="/equipment/new"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Add Equipment
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-indigo-600 truncate">Compressor ABC-123</p>
                      <div className="ml-2 flex flex-shrink-0">
                        <p className="inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Completed
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          Maintenance performed by John Doe
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>Today, 10:30 AM</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-indigo-600 truncate">Drill XP-450</p>
                      <div className="ml-2 flex flex-shrink-0">
                        <p className="inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Scheduled
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          Next maintenance due in 3 days
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>Apr 5, 2026</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-indigo-600 truncate">Generator GH-789</p>
                      <div className="ml-2 flex flex-shrink-0">
                        <p className="inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Overdue
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          Maintenance overdue by 2 days
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>Apr 1, 2026</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Upcoming Maintenances */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Upcoming Maintenances</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {stats && stats.scheduled_maintenance === 0 ? (
                <div className="px-4 py-12 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No scheduled maintenances</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    No upcoming maintenance tasks scheduled.
                  </p>
                </div>
              ) : (
                <>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="ml-4">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">Pump XYZ-321</h4>
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Next week
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          <p>Last maintenance: Mar 15, 2026</p>
                          <p>Due: Apr 12, 2026</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="ml-4">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">Welder DEF-456</h4>
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            This week
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          <p>Last maintenance: Feb 10, 2026</p>
                          <p>Due: Apr 8, 2026</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="ml-4">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">Forklift LMN-789</h4>
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Today
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          <p>Last maintenance: Mar 20, 2026</p>
                          <p>Due: Today</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;