import { create } from 'zustand';
import { AuthState, User, UserRole, NewUserInput } from '../types';
import { persist } from 'zustand/middleware';

// 简单密码哈希（桌面应用场景）
const SALT = 'dbl-rental-2024';
const hashPassword = (password: string): string => {
  return btoa(SALT + ':' + password);
};
const verifyPassword = (inputPassword: string, hashedPassword: string): boolean => {
  return hashPassword(inputPassword) === hashedPassword;
};

// 简单字符串哈希（用于激活码验证）
const hashCode = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
};

// 权限定义
export interface Permission {
  name: string;
  description: string;
}

// 角色权限映射
const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    { name: 'user:manage', description: '管理用户' },
    { name: 'user:delete', description: '删除用户' },
    { name: 'property:manage', description: '管理房源' },
    { name: 'property:delete', description: '删除房源' },
    { name: 'tenant:manage', description: '管理租户' },
    { name: 'tenant:delete', description: '删除租户' },
    { name: 'rent:manage', description: '管理租金' },
    { name: 'rent:delete', description: '删除租金记录' },
    { name: 'maintenance:manage', description: '管理维护' },
    { name: 'maintenance:delete', description: '删除维护记录' },
    { name: 'contract:manage', description: '管理合同' },
    { name: 'contract:delete', description: '删除合同' },
    { name: 'utility:manage', description: '管理水电费' },
    { name: 'utility:delete', description: '删除水电费账单' },
    { name: 'setting:manage', description: '管理设置' },
  ],
  manager: [
    { name: 'property:manage', description: '管理房源' },
    { name: 'tenant:manage', description: '管理租户' },
    { name: 'rent:manage', description: '管理租金' },
    { name: 'maintenance:manage', description: '管理维护' },
    { name: 'contract:manage', description: '管理合同' },
    { name: 'utility:manage', description: '管理水电费' },
  ],
  staff: [
    { name: 'tenant:view', description: '查看租户' },
    { name: 'rent:view', description: '查看租金' },
    { name: 'maintenance:create', description: '创建维护记录' },
  ],
};

// 初始用户数据
const initialUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    password: hashPassword('admin123'), // 使用哈希存储
    name: '管理员',
    phone: '13800138000',
    email: 'admin@example.com',
    role: 'admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// 登录状态管理
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      users: initialUsers,
      isActivated: true,
      activate: (registrationCode) => {
        // 使用哈希验证激活码
        const codeHash = hashCode(registrationCode);
        const validHashes = [
          hashCode('7219873056289056'),
          hashCode('DBL2024'),
        ];
        if (validHashes.includes(codeHash)) {
          set({ isActivated: true });
          return true;
        }
        return false;
      },
      login: (username, password) => {
        const { isActivated, users } = get();
        if (!isActivated) {
          return false;
        }

        const user = users.find(u => u.username === username);
        if (!user) return false;

        // 兼容旧密码（明文）和新密码（哈希）
        const isMatch = verifyPassword(password, user.password) || user.password === password;

        if (isMatch) {
          // 如果是明文密码，自动升级为哈希
          if (user.password === password) {
            const updatedUsers = users.map(u =>
              u.id === user.id ? { ...u, password: hashPassword(password) } : u
            );
            set({ users: updatedUsers });
          }
          set({ user: { ...user, password: '' }, isAuthenticated: true }); // session 中不存密码
          return true;
        }
        return false;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
      addUser: (user: NewUserInput) => {
        const { users } = get();
        const newUser: User = {
          id: Date.now().toString(),
          username: user.username,
          password: hashPassword(user.password), // 使用哈希存储
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role || 'staff', // 默认角色为staff
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const updatedUsers = [...users, newUser];
        set({ users: updatedUsers });
      },
      updateUser: (updatedUser) => {
        const { users } = get();
        const newUsers = users.map((user) =>
          user.id === updatedUser.id
            ? {
                ...updatedUser,
                updatedAt: new Date().toISOString(),
              }
            : user
        );
        set({ users: newUsers });
      },
      deleteUser: (userId) => {
        const { users, user } = get();
        // 不能删除当前登录用户
        if (user?.id === userId) {
          return false;
        }
        const newUsers = users.filter((u) => u.id !== userId);
        set({ users: newUsers });
        return true;
      },
      setUsers: (newUsers) => set({ users: newUsers }),
      // 权限检查方法
      hasPermission: (permission) => {
        const { user } = get();
        if (!user) return false;
        const permissions = rolePermissions[user.role];
        return permissions.some(p => p.name === permission);
      },
      getUserPermissions: () => {
        const { user } = get();
        if (!user) return [];
        const permissions = rolePermissions[user.role];
        return permissions.map(p => p.name);
      },
      isAdmin: () => {
        const { user } = get();
        return user?.role === 'admin';
      },
      isManager: () => {
        const { user } = get();
        return user?.role === 'manager';
      },
      isStaff: () => {
        const { user } = get();
        return user?.role === 'staff';
      },
    }),
    {
      name: 'auth-storage',
      // 确保不会用初始数据覆盖已有的持久化数据
      merge: (persistedState, currentState) => {
        const merged = {
          ...currentState,
          ...(persistedState as any),
        };

        // 确保至少有一个默认用户
        if (!merged.users || merged.users.length === 0) {
          merged.users = initialUsers;
        } else {
          // 确保所有用户都有role字段，admin用户始终是admin角色
          merged.users = merged.users.map((user: any) => ({
            ...user,
            role: user.username === 'admin' ? 'admin' : (user.role || 'staff'),
            // 移除 password 强制重置，保留用户修改后的密码
          }));
        }

        // 确保当前登录用户也有正确的角色
        if (merged.user) {
          if (merged.user.username === 'admin') {
            merged.user.role = 'admin';
          } else if (!merged.user.role) {
            merged.user.role = 'staff';
          }
        }

        return merged;
      },
    }
  )
);
