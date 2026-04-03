import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getEquipmentById, createEquipment, updateEquipment } from '../services/api';

// Define the equipment schema
const equipmentSchema = z.object({
  type: z.string().min(1, 'Equipment type is required'),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  serial: z.string().optional(),
  last_to_date: z.string().optional(),
  next_to_date: z.string().optional(),
  status: z.enum(['active', 'repair', 'retired'], {
    required_error: 'Status is required',
    invalid_type_error: 'Status must be active, repair, or retired'
  }),
  location: z.string().optional(),
  responsible_person: z.string().optional(),
  notes: z.string().optional(),
});

type EquipmentFormData = z.infer<typeof equipmentSchema>;

const EquipmentForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const { data: equipment, isLoading } = useQuery(
    ['equipment-item', id],
    () => getEquipmentById(Number(id)),
    {
      enabled: isEditing,
      retry: 1,
    }
  );

  // Set up the form
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue
  } = useForm<EquipmentFormData>({
    resolver: zodResolver(equipmentSchema),
  });

  // Initialize form with equipment data if editing
  useEffect(() => {
    if (equipment) {
      setValue('type', equipment.type || '');
      setValue('brand', equipment.brand || '');
      setValue('model', equipment.model || '');
      setValue('serial', equipment.serial || '');
      setValue('last_to_date', equipment.last_to_date || '');
      setValue('next_to_date', equipment.next_to_date || '');
      setValue('status', equipment.status || 'active');
      setValue('location', equipment.location || '');
      setValue('responsible_person', equipment.responsible_person || '');
      setValue('notes', equipment.notes || '');
    }
  }, [equipment, setValue]);

  // Create mutation
  const createMutation = useMutation(createEquipment, {
    onSuccess: () => {
      queryClient.invalidateQueries(['equipment']);
      navigate('/equipment');
    },
  });

  // Update mutation
  const updateMutation = useMutation(updateEquipment, {
    onSuccess: () => {
      queryClient.invalidateQueries(['equipment']);
      navigate('/equipment');
    },
  });

  const onSubmit = async (data: EquipmentFormData) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: Number(id), ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (error) {
      console.error('Error saving equipment:', error);
    }
  };

  if (isEditing && isLoading) {
    return <div className="flex justify-center items-center h-64">Loading equipment...</div>;
  }

  return (
    <div className="pt-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditing ? 'Edit Equipment' : 'Add New Equipment'}
        </h1>

        <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Equipment Type */}
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                    Equipment Type *
                  </label>
                  <div className="mt-1">
                    <input
                      id="type"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.type ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('type')}
                    />
                    {errors.type && (
                      <p className="mt-2 text-sm text-red-600">{errors.type.message}</p>
                    )}
                  </div>
                </div>

                {/* Brand */}
                <div>
                  <label htmlFor="brand" className="block text-sm font-medium text-gray-700">
                    Brand *
                  </label>
                  <div className="mt-1">
                    <input
                      id="brand"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.brand ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('brand')}
                    />
                    {errors.brand && (
                      <p className="mt-2 text-sm text-red-600">{errors.brand.message}</p>
                    )}
                  </div>
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="model" className="block text-sm font-medium text-gray-700">
                    Model *
                  </label>
                  <div className="mt-1">
                    <input
                      id="model"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.model ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('model')}
                    />
                    {errors.model && (
                      <p className="mt-2 text-sm text-red-600">{errors.model.message}</p>
                    )}
                  </div>
                </div>

                {/* Serial Number */}
                <div>
                  <label htmlFor="serial" className="block text-sm font-medium text-gray-700">
                    Serial Number
                  </label>
                  <div className="mt-1">
                    <input
                      id="serial"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.serial ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('serial')}
                    />
                    {errors.serial && (
                      <p className="mt-2 text-sm text-red-600">{errors.serial.message}</p>
                    )}
                  </div>
                </div>

                {/* Last Maintenance Date */}
                <div>
                  <label htmlFor="last_to_date" className="block text-sm font-medium text-gray-700">
                    Last Maintenance Date
                  </label>
                  <div className="mt-1">
                    <input
                      id="last_to_date"
                      type="date"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.last_to_date ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('last_to_date')}
                    />
                    {errors.last_to_date && (
                      <p className="mt-2 text-sm text-red-600">{errors.last_to_date.message}</p>
                    )}
                  </div>
                </div>

                {/* Next Maintenance Date */}
                <div>
                  <label htmlFor="next_to_date" className="block text-sm font-medium text-gray-700">
                    Next Maintenance Date
                  </label>
                  <div className="mt-1">
                    <input
                      id="next_to_date"
                      type="date"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.next_to_date ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('next_to_date')}
                    />
                    {errors.next_to_date && (
                      <p className="mt-2 text-sm text-red-600">{errors.next_to_date.message}</p>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status *
                  </label>
                  <div className="mt-1">
                    <select
                      id="status"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.status ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('status')}
                    >
                      <option value="active">Active</option>
                      <option value="repair">Repair</option>
                      <option value="retired">Retired</option>
                    </select>
                    {errors.status && (
                      <p className="mt-2 text-sm text-red-600">{errors.status.message}</p>
                    )}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                    Location
                  </label>
                  <div className="mt-1">
                    <input
                      id="location"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.location ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('location')}
                    />
                    {errors.location && (
                      <p className="mt-2 text-sm text-red-600">{errors.location.message}</p>
                    )}
                  </div>
                </div>

                {/* Responsible Person */}
                <div>
                  <label htmlFor="responsible_person" className="block text-sm font-medium text-gray-700">
                    Responsible Person
                  </label>
                  <div className="mt-1">
                    <input
                      id="responsible_person"
                      type="text"
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.responsible_person ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('responsible_person')}
                    />
                    {errors.responsible_person && (
                      <p className="mt-2 text-sm text-red-600">{errors.responsible_person.message}</p>
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    Notes
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="notes"
                      rows={3}
                      className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border ${
                        errors.notes ? 'border-red-300' : 'border-gray-300'
                      } rounded-md`}
                      {...register('notes')}
                    />
                    {errors.notes && (
                      <p className="mt-2 text-sm text-red-600">{errors.notes.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/equipment')}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {isSubmitting
                    ? (isEditing ? 'Updating...' : 'Creating...')
                    : (isEditing ? 'Update Equipment' : 'Create Equipment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentForm;