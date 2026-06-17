// Properties API

import client from './client';
import type { Property } from '../types';

// Pagination response type
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Property stats type
interface PropertyStats {
  total: number;
  byStatus: {
    occupied: number;
    vacant: number;
    maintenance: number;
  };
  byType: {
    apartment: number;
    house: number;
    commercial: number;
  };
}

// Get all properties with pagination
export const getProperties = (page = 1, limit = 20) =>
  client.get<PaginatedResponse<Property>>('/api/properties', { params: { page, limit } });

// Get single property
export const getProperty = (id: string) =>
  client.get<{ data: Property }>(`/api/properties/${id}`);

// Create property
export const createProperty = (data: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) =>
  client.post<{ data: Property }>('/api/properties', data);

// Update property
export const updateProperty = (id: string, data: Partial<Property>) =>
  client.put<{ data: Property }>(`/api/properties/${id}`, data);

// Delete property
export const deleteProperty = (id: string) =>
  client.delete(`/api/properties/${id}`);

// Get property statistics
export const getPropertyStats = () =>
  client.get<{ data: PropertyStats }>('/api/properties/stats');
