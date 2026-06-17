// Contract Templates API

import client from './client';
import type { ContractTemplate } from '../types';

// Get all contract templates
export const getContractTemplates = () =>
  client.get<{ data: ContractTemplate[] }>('/api/contractTemplates');

// Get single contract template
export const getContractTemplate = (id: string) =>
  client.get<{ data: ContractTemplate }>(`/api/contractTemplates/${id}`);

// Create contract template
export const createContractTemplate = (data: Omit<ContractTemplate, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: ContractTemplate }>('/api/contractTemplates', data);

// Update contract template
export const updateContractTemplate = (id: string, data: Partial<ContractTemplate>) =>
  client.put<{ data: ContractTemplate }>(`/api/contractTemplates/${id}`, data);

// Delete contract template
export const deleteContractTemplate = (id: string) =>
  client.delete(`/api/contractTemplates/${id}`);
