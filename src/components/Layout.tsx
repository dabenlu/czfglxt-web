import React, { ReactNode } from 'react';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50 flex-col">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </div>
      </div>
      <div className="bg-white border-t border-gray-200 py-4 px-6 text-center text-gray-500 text-sm">
        Copyright © 2026 DABENLU. All rights reserved.
      </div>
    </div>
  );
};

export default Layout;