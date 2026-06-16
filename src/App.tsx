import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { scheduler } from './utils/scheduler';
import { useDatabaseInit, useDatabaseSync } from './hooks/useDatabase';
import Activate from './pages/Activate';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import Tenants from './pages/Tenants';
import Contracts from './pages/Contracts';
import ContractTemplates from './pages/ContractTemplates';
import Rent from './pages/Rent';
import MeterReading from './pages/MeterReading';
import Equipment from './pages/Equipment';
import Users from './pages/Users';
import BackupRestore from './pages/BackupRestore';

import Layout from './components/Layout';

const App: React.FC = () => {
  const { isAuthenticated, isActivated, initActivatedStatus } = useAuthStore();
  const { isInitialized } = useDatabaseInit();

  useDatabaseSync();

  // 数据库初始化完成后，恢复激活状态
  useEffect(() => {
    if (isInitialized) {
      initActivatedStatus();
    }
  }, [isInitialized, initActivatedStatus]);

  useEffect(() => {
    scheduler.start();
    return () => {
      scheduler.stop();
    };
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">正在加载数据...</p>
        </div>
      </div>
    );
  }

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
          path="/contract-templates" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <ContractTemplates />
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
          path="/meter-reading" 
          element={
            <ActivatedRoute>
              <ProtectedRoute>
                <Layout>
                  <MeterReading />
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
