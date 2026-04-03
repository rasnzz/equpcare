import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getAllUsers, 
  toggleUserActiveStatus, 
  grantUserAccess, 
  getSystemStats,
  getPromoCodes,
  createPromoCode,
  deletePromoCode
} from '../services/api';
import { useAuthStore } from '../stores/authStore';

interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  access_expires_at: string | null;
  created_at: string;
}

const AdminPanel: React.FC = () => {
  const { user } = useAuthStore();
  const [selectedUser] = useState<User | null>(null); // Don't need setter, only used for conditional checks
  const [showPromoForm, setShowPromoForm] = useState(false);
  const queryClient = useQueryClient();
  
  const { data: users, isLoading: usersLoading, isError: usersError } = useQuery(
    ['admin-users'],
    getAllUsers,
    {
      enabled: user?.role === 'admin',
      retry: 1,
    }
  );
  
  const { data: promoCodes, isLoading: promoCodesLoading, isError: promoCodesError } = useQuery(
    ['promo-codes'],
    getPromoCodes,
    {
      enabled: user?.role === 'admin',
      retry: 1,
    }
  );

  const toggleUserStatusMutation = useMutation(
    (userId: number) => toggleUserActiveStatus(userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['admin-users']);
      }
    }
  );

  const grantAccessMutation = useMutation(
    (params: { userId: number, days: number }) => grantUserAccess(params),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['admin-users']);
        if (selectedUser) {
          queryClient.invalidateQueries(['user-equipment', selectedUser.id]);
        }
      }
    }
  );

  const createPromoCodeMutation = useMutation(
    (promoCodeData: any) => createPromoCode(promoCodeData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['promo-codes']);
        setShowPromoForm(false);
      }
    }
  );

  const deletePromoCodeMutation = useMutation(
    (promoCodeId: number) => deletePromoCode(promoCodeId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['promo-codes']);
      }
    }
  );

  const { data: systemStats } = useQuery(
    ['system-stats'],
    getSystemStats,
    {
      enabled: user?.role === 'admin',
      retry: 1,
      staleTime: 300000, // 5 minutes
    }
  );

  if (user?.role !== 'admin') {
    return (
      <div className="pt-8">
        <div className="max-w-3xl mx-auto bg-white shadow sm:rounded-lg p-6">
          <h2 className="text-xl font-semibold text-red-600">Access Denied</h2>
          <p className="mt-2 text-gray-600">
            You must be an administrator to access this panel.
          </p>
        </div>
      </div>
    );
  }

  const isLoading = usersLoading || promoCodesLoading;
  const isError = usersError || promoCodesError;

  if (isLoading) return <div className="flex justify-center items-center h-64">Loading admin data...</div>;
  if (isError) return <div className="text-red-500 text-center h-64 flex items-center justify-center">Error loading admin data</div>;

  const handleToggleUserStatus = (userId: number) => {
    toggleUserStatusMutation.mutate(userId);
  };

  const handleGrantAccess = (userId: number, days: number) => {
    grantAccessMutation.mutate({ userId, days });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No expiration';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="mt-1 text-sm text-gray-700">
              Manage users and system settings.
            </p>
          </div>
        </div>

        {/* System Stats */}
        {systemStats && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {systemStats.total_users}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Active Users</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {systemStats.active_users}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Expired Access</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {systemStats.expired_access_users}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4:0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Equipment</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {systemStats.total_equipment}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Promo Code Management Section */}
        <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Promo Code Management</h3>
              <p className="mt-1 text-sm text-gray-500">Create and manage registration promo codes</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPromoForm(!showPromoForm)}
              className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {showPromoForm ? 'Cancel' : 'Create Promo Code'}
            </button>
          </div>
          
          {showPromoForm && (
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createPromoCodeMutation.mutate({
                  code: formData.get('code') as string,
                  description: formData.get('description') as string,
                  duration_days: parseInt(formData.get('duration_days') as string) || undefined,
                  max_uses: parseInt(formData.get('max_uses') as string) || undefined,
                  valid_until: formData.get('valid_until') as string || undefined,
                  is_active: true
                });
                e.currentTarget.reset();
              }} 
              className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                
                <div className="sm:col-span-2">
                  <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                    Promo Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    id="code"
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Enter the promo code"
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    id="description"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Description (optional)"
                  />
                </div>
                
                <div className="sm:col-span-1">
                  <label htmlFor="duration_days" className="block text-sm font-medium text-gray-700">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    name="duration_days"
                    id="duration_days"
                    min="1"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Days of access"
                  />
                </div>
                
                <div className="sm:col-span-1">
                  <label htmlFor="max_uses" className="block text-sm font-medium text-gray-700">
                    Max Uses
                  </label>
                  <input
                    type="number"
                    name="max_uses"
                    id="max_uses"
                    min="1"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Max allowed uses"
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="valid_until" className="block text-sm font-medium text-gray-700">
                    Valid Until (optional)
                  </label>
                  <input
                    type="date"
                    name="valid_until"
                    id="valid_until"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                
                <div className="sm:col-span-4 flex items-end">
                  <button
                    type="submit"
                    disabled={createPromoCodeMutation.isLoading}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    {createPromoCodeMutation.isLoading ? 'Creating...' : 'Create Promo Code'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {(promoCodes && promoCodes.length > 0) && (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Uses
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valid Until
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {promoCodes?.map((promo: any) => (
                  <tr key={promo.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{promo.code}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{promo.description || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{promo.duration_days || 'N/A'} days</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{promo.used_count}/{promo.max_uses || '∞'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {promo.valid_until ? new Date(promo.valid_until).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        promo.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {promo.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => deletePromoCodeMutation.mutate(promo.id)}
                        disabled={deletePromoCodeMutation.isLoading}
                        className="text-red-600 hover:text-red-900"
                      >
                        {deletePromoCodeMutation.isLoading ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          
          {promoCodes && promoCodes.length === 0 && (
            <div className="text-center p-8">
              <p className="text-gray-500">No promo codes yet. Create one to enable user registration.</p>
            </div>
          )}
        </div>

        {/* User Management Table */}
        <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">User Management</h3>
            <p className="mt-1 text-sm text-gray-500">
              Manage all users in the system.
            </p>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Access Expiration
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users?.map((user: User) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <span className="text-indigo-800 font-medium">
                            {user.username?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 capitalize">{user.role}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      user.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(user.access_expires_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleToggleUserStatus(user.id)}
                      disabled={toggleUserStatusMutation.isLoading}
                      className={`text-${
                        user.is_active ? 'red' : 'green'
                      }-600 hover:text-${user.is_active ? 'red' : 'green'}-900 mr-3`}
                    >
                      {toggleUserStatusMutation.isLoading ? '...' : user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => {
                        const days = parseInt(prompt('Enter number of days to add to access:') || '0');
                        if (days > 0) handleGrantAccess(user.id, days);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Grant Access
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;