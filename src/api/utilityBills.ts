// Utility Bills API

import client from './client';
import type { UtilityBill } from '../types';

// Get all utility bills
export const getUtilityBills = () =>
  client.get<{ data: UtilityBill[] }>('/api/utilityBills');

// Get utility bills by tenant
export const getUtilityBillsByTenant = (tenantId: string) =>
  client.get<{ data: UtilityBill[] }>(`/api/utilityBills/tenant/${tenantId}`);

// Get utility bills by property
export const getUtilityBillsByProperty = (propertyId: string) =>
  client.get<{ data: UtilityBill[] }>(`/api/utilityBills/property/${propertyId}`);

// Get utility bills by contract
export const getUtilityBillsByContract = (contractId: string) =>
  client.get<{ data: UtilityBill[] }>(`/api/utilityBills/contract/${contractId}`);

// Get single utility bill
export const getUtilityBill = (id: string) =>
  client.get<{ data: UtilityBill }>(`/api/utilityBills/${id}`);

// Create utility bill
export const createUtilityBill = (data: Omit<UtilityBill, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: UtilityBill }>('/api/utilityBills', data);

// Update utility bill
export const updateUtilityBill = (id: string, data: Partial<UtilityBill>) =>
  client.put<{ data: UtilityBill }>(`/api/utilityBills/${id}`, data);

// Delete utility bill
export const deleteUtilityBill = (id: string) =>
  client.delete(`/api/utilityBills/${id}`);
