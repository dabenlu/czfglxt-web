// Landlords API

import client from './client';
import type { Landlord } from '../types';

// Get all landlords
export const getLandlords = () =>
  client.get<{ data: Landlord[] }>('/api/landlords');

// Get single landlord
export const getLandlord = (id: string) =>
  client.get<{ data: Landlord }>(`/api/landlords/${id}`);

// Create landlord
export const createLandlord = (data: Omit<Landlord, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: Landlord }>('/api/landlords', data);

// Update landlord
export const updateLandlord = (id: string, data: Partial<Landlord>) =>
  client.put<{ data: Landlord }>(`/api/landlords/${id}`, data);

// Delete landlord
export const deleteLandlord = (id: string) =>
  client.delete(`/api/landlords/${id}`);
