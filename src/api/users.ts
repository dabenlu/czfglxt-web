// Users API

import client from './client';
import type { User, NewUserInput } from '../types';

// Get all users
export const getUsers = (role?: string) =>
  client.get<{ data: User[] }>('/api/users', { params: role ? { role } : undefined });

// Get single user
export const getUser = (id: string) =>
  client.get<{ data: User }>(`/api/users/${id}`);

// Create user
export const createUser = (data: NewUserInput) =>
  client.post<{ data: User }>('/api/users', data);

// Update user
export const updateUser = (id: string, data: Partial<User>) =>
  client.put<{ data: User }>(`/api/users/${id}`, data);

// Update user password
export const updateUserPassword = (id: string, newPassword: string) =>
  client.put<{ data: { message: string } }>(`/api/users/${id}/password`, { newPassword });

// Delete user
export const deleteUser = (id: string) =>
  client.delete(`/api/users/${id}`);
