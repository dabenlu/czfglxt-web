import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Building, 
  Users, 
  FileText, 
  DollarSign, 
  Wrench, 
  Users as UserIcon, 
  Database, 
  LogOut 
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { logout, user, isAdmin, isManager, isStaff } = useAuthStore();
  
  // 定义菜单项
  const menuItems = [
    { icon: <Home size={20} />, label: '仪表盘', path: '/', requireAdmin: false, requireManager: false, requireStaff: false },
    { icon: <Building size={20} />, label: '房源管理', path: '/properties', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <Users size={20} />, label: '租户管理', path: '/tenants', requireAdmin: true, requireManager: true, requireStaff: true },
    { icon: <FileText size={20} />, label: '合同管理', path: '/contracts', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <DollarSign size={20} />, label: '租金管理', path: '/rent', requireAdmin: true, requireManager: true, requireStaff: true },
    { icon: <Wrench size={20} />, label: '设备管理', path: '/equipment', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <UserIcon size={20} />, label: '用户管理', path: '/users', requireAdmin: true, requireManager: false, requireStaff: false },
    { icon: <Database size={20} />, label: '备份恢复', path: '/backup-restore', requireAdmin: true, requireManager: false, requireStaff: false },
  ];

  // 调试信息
  console.log('Sidebar - user:', user);
  console.log('Sidebar - user role:', user?.role);
  console.log('Sidebar - isAdmin():', isAdmin());
  console.log('Sidebar - isManager():', isManager());
  console.log('Sidebar - isStaff():', isStaff());
  console.log('Sidebar - 菜单项:', menuItems);

  return (
    <div className="w-64 sm:w-56 md:w-64 bg-blue-900 text-white h-full flex flex-col">
      <div className="p-4 border-b border-blue-800">
        <div className="flex justify-center mb-3">
          <img src="./LOGO.svg" alt="Logo" className="w-16 h-16" />
        </div>
        <h1 className="text-xl font-bold text-center">智能租房管理系统V1.0</h1>
        {user && (
          <div className="mt-2 text-sm text-blue-100">
            <p className="text-center">欢迎，{user.name || user.username}</p>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <nav className="space-y-2">
          {menuItems.filter(item => {
            // 调试信息
            console.log('检查菜单项:', item.label);
            console.log('  requireAdmin:', item.requireAdmin, 'isAdmin():', isAdmin());
            console.log('  requireManager:', item.requireManager, 'isManager():', isManager());
            console.log('  requireStaff:', item.requireStaff, 'isStaff():', isStaff());
            
            // 仪表盘始终显示
            if (!item.requireAdmin && !item.requireManager && !item.requireStaff) {
              return true;
            }
            // 检查用户角色权限
            const shouldShow = (item.requireAdmin && isAdmin()) || 
                           (item.requireManager && isManager()) || 
                           (item.requireStaff && isStaff());
            console.log('  显示:', shouldShow);
            return shouldShow;
          }).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-3 py-2.5 rounded-md transition-colors ${location.pathname === item.path ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800 hover:text-white'}`}
            >
              <span className="mr-3 flex-shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
        
        {/* 退出登录按钮放在菜单区域内，靠近备份恢复按钮 */}
        <div className="mt-4 pt-4 border-t border-blue-800">
          <button
            onClick={logout}
            className="flex items-center w-full px-3 py-2 rounded-md text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            <LogOut size={18} className="mr-2 flex-shrink-0" />
            <span>退出登录</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
