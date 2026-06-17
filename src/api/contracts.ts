// Contracts API

import client from './client';
import type { Contract } from '../types';

// Get all contracts
export const getContracts = () =>
  client.get<{ data: Contract[] }>('/api/contracts');

// Get single contract
export const getContract = (id: string) =>
  client.get<{ data: Contract }>(`/api/contracts/${id}`);

// Create contract
export const createContract = (data: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: Contract }>('/api/contracts', data);

// Update contract
export const updateContract = (id: string, data: Partial<Contract>) =>
  client.put<{ data: Contract }>(`/api/contracts/${id}`, data);

// Delete contract
export const deleteContract = (id: string) =>
  client.delete(`/api/contracts/${id}`);
