// Rent Receipts API

import client from './client';
import type { RentReceipt } from '../types';

// Get all rent receipts
export const getRentReceipts = () =>
  client.get<{ data: RentReceipt[] }>('/api/rentReceipts');

// Get rent receipts by tenant
export const getRentReceiptsByTenant = (tenantId: string) =>
  client.get<{ data: RentReceipt[] }>(`/api/rentReceipts/tenant/${tenantId}`);

// Get rent receipts by property
export const getRentReceiptsByProperty = (propertyId: string) =>
  client.get<{ data: RentReceipt[] }>(`/api/rentReceipts/property/${propertyId}`);

// Get rent receipts by contract
export const getRentReceiptsByContract = (contractId: string) =>
  client.get<{ data: RentReceipt[] }>(`/api/rentReceipts/contract/${contractId}`);

// Get rent receipts by status
export const getRentReceiptsByStatus = (status: string) =>
  client.get<{ data: RentReceipt[] }>(`/api/rentReceipts/status/${status}`);

// Get single rent receipt
export const getRentReceipt = (id: string) =>
  client.get<{ data: RentReceipt }>(`/api/rentReceipts/${id}`);

// Create rent receipt
export const createRentReceipt = (data: Omit<RentReceipt, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: RentReceipt }>('/api/rentReceipts', data);

// Update rent receipt
export const updateRentReceipt = (id: string, data: Partial<RentReceipt>) =>
  client.put<{ data: RentReceipt }>(`/api/rentReceipts/${id}`, data);

// Delete rent receipt
export const deleteRentReceipt = (id: string) =>
  client.delete(`/api/rentReceipts/${id}`);
