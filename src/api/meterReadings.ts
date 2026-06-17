// Meter Readings API

import client from './client';
import type { MeterReading } from '../types';

// Get all meter readings
export const getMeterReadings = () =>
  client.get<{ data: MeterReading[] }>('/api/meterReadings');

// Get meter readings by meter
export const getMeterReadingsByMeter = (meterId: string) =>
  client.get<{ data: MeterReading[] }>(`/api/meterReadings/meter/${meterId}`);

// Get meter readings by property
export const getMeterReadingsByProperty = (propertyId: string) =>
  client.get<{ data: MeterReading[] }>(`/api/meterReadings/property/${propertyId}`);

// Get meter readings by type
export const getMeterReadingsByType = (meterType: 'water' | 'electricity') =>
  client.get<{ data: MeterReading[] }>(`/api/meterReadings/type/${meterType}`);

// Get meter readings by reading type
export const getMeterReadingsByReadingType = (readingType: 'auto' | 'manual' | 'remote') =>
  client.get<{ data: MeterReading[] }>(`/api/meterReadings/readingType/${readingType}`);

// Get single meter reading
export const getMeterReading = (id: string) =>
  client.get<{ data: MeterReading }>(`/api/meterReadings/${id}`);

// Create meter reading
export const createMeterReading = (data: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: MeterReading }>('/api/meterReadings', data);

// Update meter reading
export const updateMeterReading = (id: string, data: Partial<MeterReading>) =>
  client.put<{ data: MeterReading }>(`/api/meterReadings/${id}`, data);

// Delete meter reading
export const deleteMeterReading = (id: string) =>
  client.delete(`/api/meterReadings/${id}`);
