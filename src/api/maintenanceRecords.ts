// Maintenance Records API

import client from './client';
import type { MaintenanceRecord } from '../types';

// Get all maintenance records
export const getMaintenanceRecords = () =>
  client.get<{ data: MaintenanceRecord[] }>('/api/maintenanceRecords');

// Get maintenance records by property
export const getMaintenanceRecordsByProperty = (propertyId: string) =>
  client.get<{ data: MaintenanceRecord[] }>(`/api/maintenanceRecords/property/${propertyId}`);

// Get maintenance records by equipment
export const getMaintenanceRecordsByEquipment = (equipmentId: string) =>
  client.get<{ data: MaintenanceRecord[] }>(`/api/maintenanceRecords/equipment/${equipmentId}`);

// Get maintenance records by status
export const getMaintenanceRecordsByStatus = (status: string) =>
  client.get<{ data: MaintenanceRecord[] }>(`/api/maintenanceRecords/status/${status}`);

// Get single maintenance record
export const getMaintenanceRecord = (id: string) =>
  client.get<{ data: MaintenanceRecord }>(`/api/maintenanceRecords/${id}`);

// Create maintenance record
export const createMaintenanceRecord = (data: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: MaintenanceRecord }>('/api/maintenanceRecords', data);

// Update maintenance record
export const updateMaintenanceRecord = (id: string, data: Partial<MaintenanceRecord>) =>
  client.put<{ data: MaintenanceRecord }>(`/api/maintenanceRecords/${id}`, data);

// Delete maintenance record
export const deleteMaintenanceRecord = (id: string) =>
  client.delete(`/api/maintenanceRecords/${id}`);
