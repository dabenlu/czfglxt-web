// Rent Records API

import client from './client';
import type { RentRecord } from '../types';

// Get all rent records
export const getRentRecords = () =>
  client.get<{ data: RentRecord[] }>('/api/rentRecords');

// Get rent records by tenant
export const getRentRecordsByTenant = (tenantId: string) =>
  client.get<{ data: RentRecord[] }>(`/api/rentRecords/tenant/${tenantId}`);

// Get rent records by property
export const getRentRecordsByProperty = (propertyId: string) =>
  client.get<{ data: RentRecord[] }>(`/api/rentRecords/property/${propertyId}`);

// Get rent records by status
export const getRentRecordsByStatus = (status: string) =>
  client.get<{ data: RentRecord[] }>(`/api/rentRecords/status/${status}`);

// Get single rent record
export const getRentRecord = (id: string) =>
  client.get<{ data: RentRecord }>(`/api/rentRecords/${id}`);

// Create rent record
export const createRentRecord = (data: Omit<RentRecord, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: RentRecord }>('/api/rentRecords', data);

// Update rent record
export const updateRentRecord = (id: string, data: Partial<RentRecord>) =>
  client.put<{ data: RentRecord }>(`/api/rentRecords/${id}`, data);

// Delete rent record
export const deleteRentRecord = (id: string) =>
  client.delete(`/api/rentRecords/${id}`);
