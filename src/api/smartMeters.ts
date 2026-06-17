// Smart Meters API

import client from './client';
import type { SmartMeter } from '../types';

// Get all smart meters
export const getSmartMeters = () =>
  client.get<{ data: SmartMeter[] }>('/api/smartMeters');

// Get smart meters by property
export const getSmartMetersByProperty = (propertyId: string) =>
  client.get<{ data: SmartMeter[] }>(`/api/smartMeters/property/${propertyId}`);

// Get smart meters by type
export const getSmartMetersByType = (meterType: 'water' | 'electricity') =>
  client.get<{ data: SmartMeter[] }>(`/api/smartMeters/type/${meterType}`);

// Get smart meters by status
export const getSmartMetersByStatus = (status: 'online' | 'offline' | 'error') =>
  client.get<{ data: SmartMeter[] }>(`/api/smartMeters/status/${status}`);

// Get single smart meter
export const getSmartMeter = (id: string) =>
  client.get<{ data: SmartMeter }>(`/api/smartMeters/${id}`);

// Create smart meter
export const createSmartMeter = (data: Omit<SmartMeter, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: SmartMeter }>('/api/smartMeters', data);

// Update smart meter
export const updateSmartMeter = (id: string, data: Partial<SmartMeter>) =>
  client.put<{ data: SmartMeter }>(`/api/smartMeters/${id}`, data);

// Delete smart meter
export const deleteSmartMeter = (id: string) =>
  client.delete(`/api/smartMeters/${id}`);

// Check smart meter status
export const checkSmartMeterStatus = (id: string) =>
  client.get<{ data: unknown }>(`/api/smartMeters/${id}/status`);
