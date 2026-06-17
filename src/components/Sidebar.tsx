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
  Calendar,
  Menu,
  X
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const { logout, user, isAdmin, isManager, isStaff } = useAuthStore();
  
  // Close sidebar when clicking on a nav link (mobile)
  const handleNavClick = () => {
    if (window.innerWidth < 768) {
      onToggle();
    }
  };
  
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



  // Render hamburger button (mobile only)
  const renderHamburgerButton = () => (
    <button
      onClick={onToggle}
      className="fixed top-4 left-4 z-50 p-2 bg-blue-900 text-white rounded-md shadow-lg lg:hidden"
      aria-label="Toggle sidebar"
    >
      {isOpen ? <X size={24} /> : <Menu size={24} />}
    </button>
  );

  // Render overlay (mobile only)
  const renderOverlay = () => (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity duration-300 lg:hidden ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={onToggle}
    />
  );

  return (
    <>
      {renderHamburgerButton()}
      {renderOverlay()}
      
      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-blue-900 text-white flex flex-col min-h-0 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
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
              // Dashboard always visible
              if (!item.requireAdmin && !item.requireManager && !item.requireStaff) {
                return true;
              }
              // Check user role permissions
              const shouldShow = (item.requireAdmin && isAdmin()) || 
                             (item.requireManager && isManager()) || 
                             (item.requireStaff && isStaff());
              return shouldShow;
            }).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleNavClick}
                className={`flex items-center px-3 py-2 rounded-md transition-colors ${location.pathname === item.path ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800 hover:text-white'}`}
              >
                <span className="mr-3 flex-shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            ))}
          </nav>
          
          {/* Logout button placed near backup-restore */}
          <div className="mt-3 pt-3 border-t border-blue-800">
            <button
              onClick={() => {
                logout();
                handleNavClick();
              }}
              className="flex items-center w-full px-3 py-2 rounded-md text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
            >
              <LogOut size={18} className="mr-2 flex-shrink-0" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
        <div className="p-3 border-t border-blue-800 text-center">
          <p className="text-xs text-blue-200">版本号:V2.0.0</p>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
