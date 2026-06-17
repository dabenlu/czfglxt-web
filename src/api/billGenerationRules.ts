// Bill Generation Rules API

import client from './client';
import type { BillGenerationRule } from '../types';

// Get all bill generation rules
export const getBillGenerationRules = () =>
  client.get<{ data: BillGenerationRule[] }>('/api/billGenerationRules');

// Get enabled bill generation rules
export const getEnabledBillGenerationRules = () =>
  client.get<{ data: BillGenerationRule[] }>('/api/billGenerationRules/enabled');

// Get single bill generation rule
export const getBillGenerationRule = (id: string) =>
  client.get<{ data: BillGenerationRule }>(`/api/billGenerationRules/${id}`);

// Create bill generation rule
export const createBillGenerationRule = (data: Omit<BillGenerationRule, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: BillGenerationRule }>('/api/billGenerationRules', data);

// Update bill generation rule
export const updateBillGenerationRule = (id: string, data: Partial<BillGenerationRule>) =>
  client.put<{ data: BillGenerationRule }>(`/api/billGenerationRules/${id}`, data);

// Delete bill generation rule
export const deleteBillGenerationRule = (id: string) =>
  client.delete(`/api/billGenerationRules/${id}`);
