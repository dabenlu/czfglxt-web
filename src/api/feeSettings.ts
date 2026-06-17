// Fee Settings API

import client from './client';
import type { FeeSetting } from '../types';

// Get all fee settings
export const getFeeSettings = () =>
  client.get<{ data: FeeSetting[] }>('/api/feeSettings');

// Get fee settings by property
export const getFeeSettingsByProperty = (propertyId: string) =>
  client.get<{ data: FeeSetting[] }>(`/api/feeSettings/property/${propertyId}`);

// Get single fee setting
export const getFeeSetting = (id: string) =>
  client.get<{ data: FeeSetting }>(`/api/feeSettings/${id}`);

// Create fee setting
export const createFeeSetting = (data: Omit<FeeSetting, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: FeeSetting }>('/api/feeSettings', data);

// Update fee setting
export const updateFeeSetting = (id: string, data: Partial<FeeSetting>) =>
  client.put<{ data: FeeSetting }>(`/api/feeSettings/${id}`, data);

// Delete fee setting
export const deleteFeeSetting = (id: string) =>
  client.delete(`/api/feeSettings/${id}`);
