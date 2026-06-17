// Tenants API

import client from './client';
import type { Tenant } from '../types';

// Get all tenants
export const getTenants = () =>
  client.get<{ data: Tenant[] }>('/api/tenants');

// Get single tenant
export const getTenant = (id: string) =>
  client.get<{ data: Tenant }>(`/api/tenants/${id}`);

// Create tenant
export const createTenant = (data: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: Tenant }>('/api/tenants', data);

// Update tenant
export const updateTenant = (id: string, data: Partial<Tenant>) =>
  client.put<{ data: Tenant }>(`/api/tenants/${id}`, data);

// Delete tenant
export const deleteTenant = (id: string) =>
  client.delete(`/api/tenants/${id}`);
