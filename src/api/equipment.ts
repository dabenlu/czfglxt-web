// Equipment API

import client from './client';
import type { Equipment } from '../types';

// Get all equipment
export const getEquipment = () =>
  client.get<{ data: Equipment[] }>('/api/equipment');

// Get equipment by property
export const getEquipmentByProperty = (propertyId: string) =>
  client.get<{ data: Equipment[] }>(`/api/equipment/property/${propertyId}`);

// Get single equipment
export const getEquipmentById = (id: string) =>
  client.get<{ data: Equipment }>(`/api/equipment/${id}`);

// Create equipment
export const createEquipment = (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: Equipment }>('/api/equipment', data);

// Update equipment
export const updateEquipment = (id: string, data: Partial<Equipment>) =>
  client.put<{ data: Equipment }>(`/api/equipment/${id}`, data);

// Delete equipment
export const deleteEquipment = (id: string) =>
  client.delete(`/api/equipment/${id}`);
