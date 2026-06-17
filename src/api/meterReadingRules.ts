// Meter Reading Rules API

import client from './client';
import type { MeterReadingRule } from '../types';

// Get all meter reading rules
export const getMeterReadingRules = () =>
  client.get<{ data: MeterReadingRule[] }>('/api/meterReadingRules');

// Get meter reading rules by meter
export const getMeterReadingRulesByMeter = (meterId: string) =>
  client.get<{ data: MeterReadingRule[] }>(`/api/meterReadingRules/meter/${meterId}`);

// Get meter reading rules by property
export const getMeterReadingRulesByProperty = (propertyId: string) =>
  client.get<{ data: MeterReadingRule[] }>(`/api/meterReadingRules/property/${propertyId}`);

// Get meter reading rules by type
export const getMeterReadingRulesByType = (meterType: 'water' | 'electricity') =>
  client.get<{ data: MeterReadingRule[] }>(`/api/meterReadingRules/type/${meterType}`);

// Get active meter reading rules
export const getActiveMeterReadingRules = () =>
  client.get<{ data: MeterReadingRule[] }>('/api/meterReadingRules/active');

// Get single meter reading rule
export const getMeterReadingRule = (id: string) =>
  client.get<{ data: MeterReadingRule }>(`/api/meterReadingRules/${id}`);

// Create meter reading rule
export const createMeterReadingRule = (data: Omit<MeterReadingRule, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: MeterReadingRule }>('/api/meterReadingRules', data);

// Update meter reading rule
export const updateMeterReadingRule = (id: string, data: Partial<MeterReadingRule>) =>
  client.put<{ data: MeterReadingRule }>(`/api/meterReadingRules/${id}`, data);

// Delete meter reading rule
export const deleteMeterReadingRule = (id: string) =>
  client.delete(`/api/meterReadingRules/${id}`);
