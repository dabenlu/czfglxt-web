import { create } from 'zustand';
import { User, UserRole, NewUserInput } from '../types';
import { login as apiLogin, logout as apiLogout, getCurrentUser } from '../api/auth';
import { getToken, removeToken } from '../api/client';

// Permission definition
export interface Permission {
  name: string;
  description: string;
}

// Role permissions mapping
const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    { name: 'user:manage', description: 'Manage users' },
    { name: 'user:delete', description: 'Delete users' },
    { name: 'property:manage', description: 'Manage properties' },
    { name: 'property:delete', description: 'Delete properties' },
    { name: 'tenant:manage', description: 'Manage tenants' },
    { name: 'tenant:delete', description: 'Delete tenants' },
    { name: 'rent:manage', description: 'Manage rent' },
    { name: 'rent:delete', description: 'Delete rent records' },
    { name: 'maintenance:manage', description: 'Manage maintenance' },
    { name: 'maintenance:delete', description: 'Delete maintenance records' },
    { name: 'contract:manage', description: 'Manage contracts' },
    { name: 'contract:delete', description: 'Delete contracts' },
    { name: 'utility:manage', description: 'Manage utilities' },
    { name: 'utility:delete', description: 'Delete utility bills' },
    { name: 'setting:manage', description: 'Manage settings' },
  ],
  manager: [
    { name: 'property:manage', description: 'Manage properties' },
    { name: 'tenant:manage', description: 'Manage tenants' },
    { name: 'rent:manage', description: 'Manage rent' },
    { name: 'maintenance:manage', description: 'Manage maintenance' },
    { name: 'contract:manage', description: 'Manage contracts' },
    { name: 'utility:manage', description: 'Manage utilities' },
  ],
  staff: [
    { name: 'tenant:view', description: 'View tenants' },
    { name: 'rent:view', description: 'View rent' },
    { name: 'maintenance:create', description: 'Create maintenance records' },
  ],
};

// Auth state interface
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  users: User[];
  loading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  addUser: (user: NewUserInput) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => boolean;
  setUsers: (users: User[]) => void;
  initAuth: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  getUserPermissions: () => string[];
  isAdmin: () => boolean;
  isManager: () => boolean;
  isStaff: () => boolean;
  clearError: () => void;
}

// Auth store
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  users: [],
  loading: false,
  error: null,

  // Login function - calls API and stores token
  login: async (username: string, password: string): Promise<boolean> => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await apiLogin(username, password);
      // Token is stored by apiLogin via setToken in client
      set({ user, isAuthenticated: true, loading: false, error: null });
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      set({ loading: false, error: errorMessage });
      return false;
    }
  },

  // Logout function - clears token
  logout: () => {
    apiLogout();
    set({ user: null, isAuthenticated: false, users: [] });
  },

  // Add user to local list
  addUser: (user: NewUserInput) => {
    const { users } = get();
    const newUser: User = {
      id: Date.now().toString(),
      username: user.username,
      password: '', // Password not stored locally
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role || 'staff',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    set({ users: updatedUsers });
  },

  // Update user in local list
  updateUser: (updatedUser: User) => {
    const { users } = get();
    const newUsers = users.map((user) =>
      user.id === updatedUser.id
        ? { ...updatedUser, updatedAt: new Date().toISOString() }
        : user
    );
    set({ users: newUsers });
  },

  // Delete user from local list
  deleteUser: (userId: string): boolean => {
    const { users, user } = get();
    // Cannot delete current logged in user
    if (user?.id === userId) {
      return false;
    }
    const newUsers = users.filter((u) => u.id !== userId);
    set({ users: newUsers });
    return true;
  },

  // Set users list
  setUsers: (newUsers: User[]) => set({ users: newUsers }),

  // Initialize auth - check if token exists and validate
  initAuth: async () => {
    set({ loading: true });
    const token = getToken();
    if (!token) {
      set({ loading: false, isAuthenticated: false });
      return;
    }
    try {
      const user = await getCurrentUser();
      set({ user, isAuthenticated: true, loading: false });
    } catch (error) {
      removeToken();
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  // Check if user has a specific permission
  hasPermission: (permission: string): boolean => {
    const { user } = get();
    if (!user) return false;
    const permissions = rolePermissions[user.role];
    return permissions.some((p) => p.name === permission);
  },

  // Get all permissions for current user
  getUserPermissions: (): string[] => {
    const { user } = get();
    if (!user) return [];
    const permissions = rolePermissions[user.role];
    return permissions.map((p) => p.name);
  },

  // Check if current user is admin
  isAdmin: (): boolean => {
    const { user } = get();
    return user?.role === 'admin';
  },

  // Check if current user is manager
  isManager: (): boolean => {
    const { user } = get();
    return user?.role === 'manager';
  },

  // Check if current user is staff
  isStaff: (): boolean => {
    const { user } = get();
    return user?.role === 'staff';
  },

  // Clear error state
  clearError: () => set({ error: null }),
}));
