import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getMaintenanceRules, 
  createMaintenanceRule, 
  updateMaintenanceRule, 
  deleteMaintenanceRule 
} from '../services/api';
import { useAuthStore } from '../stores/authStore';

interface MaintenanceRule {
  id: number;
  equipment_type: string;
  interval_days: number | null;
  interval_hours: number | null;
  priority: number;
  is_global: boolean;
  user_id: number | null;
  created_at: string;
  updated_at: string | null;
}

const MaintenanceRules: React.FC = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [editingRule, setEditingRule] = useState<MaintenanceRule | null>(null);
  const [newRule, setNewRule] = useState({
    equipment_type: '',
    interval_days: null as number | null,
    interval_hours: null as number | null,
    priority: 0,
    is_global: user?.role === 'admin' || false,
    user_id: user?.role === 'admin' ? null : user?.id || null
  });

  const { data: rules, isLoading, isError } = useQuery(
    ['maintenance-rules'],
    getMaintenanceRules,
    {
      retry: 1,
    }
  );

  const createMutation = useMutation(createMaintenanceRule, {
    onSuccess: () => {
      queryClient.invalidateQueries(['maintenance-rules']);
      setNewRule({
        equipment_type: '',
        interval_days: null,
        interval_hours: null,
        priority: 0,
        is_global: user?.role === 'admin' || false,
        user_id: user?.role === 'admin' ? null : user?.id || null
      });
    }
  });

  const updateMutation = useMutation(
    (params: { ruleId: number, data: any }) => updateMaintenanceRule(params),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['maintenance-rules']);
        setEditingRule(null);
      }
    }
  );

  const deleteMutation = useMutation(deleteMaintenanceRule, {
    onSuccess: () => {
      queryClient.invalidateQueries(['maintenance-rules']);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRule) {
      updateMutation.mutate({
        ruleId: editingRule.id,
        data: newRule
      });
    } else {
      createMutation.mutate(newRule);
    }
  };

  const handleEdit = (rule: MaintenanceRule) => {
    setEditingRule(rule);
    setNewRule({
      equipment_type: rule.equipment_type,
      interval_days: rule.interval_days,
      interval_hours: rule.interval_hours,
      priority: rule.priority,
      is_global: rule.is_global,
      user_id: rule.user_id
    });
  };

  const handleCancelEdit = () => {
    setEditingRule(null);
    setNewRule({
      equipment_type: '',
      interval_days: null,
      interval_hours: null,
      priority: 0,
      is_global: user?.role === 'admin' || false,
      user_id: user?.role === 'admin' ? null : user?.id || null
    });
  };

  const canEditRule = (rule: MaintenanceRule) => {
    return user?.role === 'admin' || rule.user_id === user?.id;
  };

  if (isLoading) return <div className="flex justify-center items-center h-64">Loading maintenance rules...</div>;
  if (isError) return <div className="text-red-500 text-center h-64 flex items-center justify-center">Error loading maintenance rules</div>;

  return (
    <div className="pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Maintenance Rules</h1>
            <p className="mt-1 text-sm text-gray-700">
              Define automatic maintenance schedules for your equipment.
            </p>
          </div>
        </div>

        {/* Form for creating/editing rules */}
        <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            {editingRule ? 'Edit Maintenance Rule' : 'Create New Maintenance Rule'}
          </h2>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="equipment_type" className="block text-sm font-medium text-gray-700">
                Equipment Type
              </label>
              <input
                type="text"
                name="equipment_type"
                id="equipment_type"
                value={newRule.equipment_type}
                onChange={(e) => setNewRule({...newRule, equipment_type: e.target.value})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="interval_days" className="block text-sm font-medium text-gray-700">
                Interval (days)
              </label>
              <input
                type="number"
                name="interval_days"
                id="interval_days"
                value={newRule.interval_days || ''}
                onChange={(e) => setNewRule({...newRule, interval_days: e.target.value ? parseInt(e.target.value) : null})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="interval_hours" className="block text-sm font-medium text-gray-700">
                Interval (hours)
              </label>
              <input
                type="number"
                name="interval_hours"
                id="interval_hours"
                value={newRule.interval_hours || ''}
                onChange={(e) => setNewRule({...newRule, interval_hours: e.target.value ? parseInt(e.target.value) : null})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                Priority
              </label>
              <input
                type="number"
                name="priority"
                id="priority"
                value={newRule.priority}
                onChange={(e) => setNewRule({...newRule, priority: parseInt(e.target.value) || 0})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            {user?.role === 'admin' && (
              <div className="sm:col-span-6">
                <div className="flex items-center">
                  <input
                    id="is_global"
                    name="is_global"
                    type="checkbox"
                    checked={newRule.is_global}
                    onChange={(e) => setNewRule({...newRule, is_global: e.target.checked})}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_global" className="ml-2 block text-sm text-gray-900">
                    Global Rule (applies to all users)
                  </label>
                </div>
              </div>
            )}

            <div className="sm:col-span-6">
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={createMutation.isLoading || updateMutation.isLoading}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {createMutation.isLoading || updateMutation.isLoading 
                    ? 'Saving...' 
                    : editingRule 
                      ? 'Update Rule' 
                      : 'Create Rule'}
                </button>
                
                {editingRule && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Rules Table */}
        <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Maintenance Rules</h3>
            <p className="mt-1 text-sm text-gray-500">
              All defined maintenance rules.
            </p>
          </div>
          
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Equipment Type
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Interval
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scope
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
              {rules?.map((rule: MaintenanceRule) => (
                <tr key={rule.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{rule.equipment_type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {rule.interval_days ? `${rule.interval_days} days` : ''}
                      {rule.interval_days && rule.interval_hours ? ' / ' : ''}
                      {rule.interval_hours ? `${rule.interval_hours} hours` : ''}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {rule.priority}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      rule.is_global 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {rule.is_global ? 'Global' : 'Personal'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(rule.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {canEditRule(rule) && (
                      <>
                        <button
                          onClick={() => handleEdit(rule)}
                          className="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate(rule.id)}
                          disabled={deleteMutation.isLoading}
                          className="text-red-600 hover:text-red-900"
                        >
                          {deleteMutation.isLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </>
                    )}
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

export default MaintenanceRules;