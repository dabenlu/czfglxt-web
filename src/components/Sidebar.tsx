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
  LogOut, 
  Settings, 
  Calendar 
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { logout, user, isAdmin, isManager, isStaff } = useAuthStore();
  const [version, setVersion] = React.useState('1.2.0');

  React.useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).electronDB?.getVersion) {
      (window as any).electronDB.getVersion().then((v: string) => {
        if (v) setVersion(v);
      }).catch(() => {});
    }
  }, []);
  
  // 定义菜单项
  const menuItems = [
    { icon: <Home size={20} />, label: '仪表盘', path: '/', requireAdmin: false, requireManager: false, requireStaff: false },
    { icon: <Building size={20} />, label: '房源管理', path: '/properties', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <Users size={20} />, label: '租户管理', path: '/tenants', requireAdmin: true, requireManager: true, requireStaff: true },
    { icon: <FileText size={20} />, label: '合同管理', path: '/contracts', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <DollarSign size={20} />, label: '租金管理', path: '/rent', requireAdmin: true, requireManager: true, requireStaff: true },
    { icon: <Calendar size={20} />, label: '水电抄表', path: '/meter-reading', requireAdmin: true, requireManager: true, requireStaff: true },
    { icon: <Wrench size={20} />, label: '设备管理', path: '/equipment', requireAdmin: true, requireManager: true, requireStaff: false },
    { icon: <UserIcon size={20} />, label: '用户管理', path: '/users', requireAdmin: true, requireManager: false, requireStaff: false },
    { icon: <Database size={20} />, label: '备份恢复', path: '/backup-restore', requireAdmin: true, requireManager: false, requireStaff: false },
  ];



  return (
    <div className="w-48 sm:w-44 md:w-48 bg-blue-900 text-white flex flex-col min-h-0">
      <div className="p-3 border-b border-blue-800">
        <div className="flex justify-center mb-2">
          <img src="./LOGO.svg" alt="Logo" className="w-14 h-14" />
        </div>
        <h1 className="text-lg font-bold text-center">DBL出租房管理系统</h1>
        {user && (
          <div className="mt-1 text-xs text-blue-100">
            <p className="text-center">欢迎您，{user.username || user.name}</p>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto sidebar-scrollbar p-2">
        <nav className="space-y-1">
          {menuItems.filter(item => {
            // 仪表盘始终显示
            if (!item.requireAdmin && !item.requireManager && !item.requireStaff) {
              return true;
            }
            // 检查用户角色权限
            const shouldShow = (item.requireAdmin && isAdmin()) || 
                           (item.requireManager && isManager()) || 
                           (item.requireStaff && isStaff());
            return shouldShow;
          }).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-3 py-2 rounded-md transition-colors ${location.pathname === item.path ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800 hover:text-white'}`}
            >
              <span className="mr-3 flex-shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
        
        {/* 退出登录按钮放在菜单区域内，靠近备份恢复按钮 */}
        <div className="mt-3 pt-3 border-t border-blue-800">
          <button
            onClick={logout}
            className="flex items-center w-full px-3 py-2 rounded-md text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            <LogOut size={18} className="mr-2 flex-shrink-0" />
            <span>退出登录</span>
          </button>
        </div>
      </div>
      <div className="p-3 border-t border-blue-800 text-center">
        <p className="text-xs text-blue-200">版本号:V{version}</p>
      </div>
    </div>
  );
};

export default Sidebar;
