import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { scheduler } from './utils/scheduler';
import Activate from './pages/Activate';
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
  const { isAuthenticated, isActivated } = useAuthStore();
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

  const ActivatedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isActivated) {
      return <Navigate to="/activate" />;
    }
    return <>{children}</>;
  };

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return <>{children}</>;
  };

  return (
    <Router>
      <Routes>
        <Route path="/activate" element={<Activate />} />
        <Route 
          path="/login" 
          element={
            <ActivatedRoute>
              <Login />
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/properties" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Properties />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/tenants" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Tenants />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/contracts" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Contracts />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/rent" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Rent />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/equipment" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Equipment />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/users" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <Users />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />
        <Route 
          path="/backup-restore" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <BackupRestore />
                </Layout>
              </ProtectedRoute>
            </ActivatedRoute>
          } 
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
