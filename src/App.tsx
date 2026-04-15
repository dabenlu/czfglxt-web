import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { scheduler } from './utils/scheduler';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import Tenants from './pages/Tenants';
import Contracts from './pages/Contracts';
import Rent from './pages/Rent';
import Equipment from './pages/Equipment';
import Users from './pages/Users';
import BackupRestore from './pages/BackupRestore';
import Layout from './components/Layout';

const App: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { checkContractExpiration } = useAppStore();

  // 应用启动时检查合同到期情况并启动调度器
  useEffect(() => {
    checkContractExpiration();
    scheduler.start();
    
    // 应用卸载时停止调度器
    return () => {
      scheduler.stop();
    };
  }, [checkContractExpiration]);

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return <>{children}</>;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/properties" 
          element={
            <ProtectedRoute>
              <Layout>
                <Properties />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/tenants" 
          element={
            <ProtectedRoute>
              <Layout>
                <Tenants />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/contracts" 
          element={
            <ProtectedRoute>
              <Layout>
                <Contracts />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/rent" 
          element={
            <ProtectedRoute>
              <Layout>
                <Rent />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/equipment" 
          element={
            <ProtectedRoute>
              <Layout>
                <Equipment />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <Layout>
                <Users />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/backup-restore" 
          element={
            <ProtectedRoute>
              <Layout>
                <BackupRestore />
              </Layout>
            </ProtectedRoute>
          } 
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
