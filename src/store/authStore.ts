import { create } from 'zustand';
import { AuthState, User, UserRole, NewUserInput } from '../types';
import { persist } from 'zustand/middleware';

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
    password: 'admin123', // 实际项目中应该加密存储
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
        const validRegistrationCode = '7219873056289056';
        const alternativeCode = 'DBL2024';
        if (registrationCode === validRegistrationCode || registrationCode === alternativeCode) {
          set({ isActivated: true });
          return true;
        }
        return false;
      },
      login: (username, password) => {
        const { isActivated, users } = get();
        if (!isActivated) {
          console.log('软件未激活');
          return false;
        }
        console.log('尝试登录:', username, '可用用户:', users.map(u => u.username));
        const user = users.find(
          (u) => u.username === username && u.password === password
        );
        if (user) {
          console.log('登录成功:', user.username);
          set({ user, isAuthenticated: true });
          return true;
        }
        console.log('登录失败: 用户名或密码错误');
        return false;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
      addUser: (user: NewUserInput) => {
        const { users } = get();
        console.log('添加新用户:', user);
        const newUser: User = {
          id: Date.now().toString(),
          username: user.username,
          password: user.password,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role || 'staff', // 默认角色为staff
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        console.log('创建的用户对象:', newUser);
        const updatedUsers = [...users, newUser];
        console.log('更新后的用户列表:', updatedUsers.map(u => u.username));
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
        console.log('合并状态 - 持久化状态:', persistedState);
        console.log('合并状态 - 当前状态:', currentState);
        
        const merged = {
          ...currentState,
          ...(persistedState as any),
        };
        
        console.log('合并状态 - 合并后状态:', merged);
        
        // 确保至少有一个默认用户
        if (!merged.users || merged.users.length === 0) {
          console.log('没有用户，使用初始用户');
          merged.users = initialUsers;
        } else {
          // 确保所有用户都有role字段，并且admin用户始终是admin角色和正确的密码
          merged.users = merged.users.map((user: any) => ({
            ...user,
            role: user.username === 'admin' ? 'admin' : (user.role || 'staff'),
            password: user.username === 'admin' ? 'admin123' : user.password,
          }));
          console.log('更新后的用户列表:', merged.users);
        }
        
        // 确保当前登录用户也有正确的角色，admin用户始终是admin角色
        if (merged.user) {
          if (merged.user.username === 'admin') {
            console.log('当前用户是admin，设置角色为admin');
            merged.user.role = 'admin';
          } else if (!merged.user.role) {
            console.log('当前用户缺少角色，设置为staff');
            merged.user.role = 'staff';
          }
        }
        
        console.log('最终合并状态:', merged);
        return merged;
      },
    }
  )
);
