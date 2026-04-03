import React from 'react';
import { ChartBarIcon } from '@heroicons/react/outline';

interface CardProps {
  title: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const Card: React.FC<CardProps> = ({ title, value, icon: Icon }) => {
  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            {Icon ? (
              <Icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
            ) : (
              <ChartBarIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
            )}
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};