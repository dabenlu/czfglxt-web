// Authentication API

import client, { getToken, setToken, removeToken } from './client';
import type { User } from '../types';

// Login response type
interface LoginResponse {
  token: string;
  user: User;
}

// Get current user response type
interface CurrentUserResponse {
  user: User;
}

// Login function
export const login = async (username: string, password: string): Promise<{ token: string; user: User }> => {
  const response = await client.post<LoginResponse>('/api/auth/login', { username, password });
  const { token, user } = response.data;
  setToken(token);
  return { token, user };
};

// Logout function
export const logout = (): void => {
  client.post('/api/auth/logout').catch(() => {
    // Ignore errors on logout
  });
  removeToken();
};

// Get current user function
export const getCurrentUser = async (): Promise<User> => {
  const response = await client.get<CurrentUserResponse>('/api/auth/me');
  return response.data.user;
};

// Export token utilities
export { getToken, setToken, removeToken };
