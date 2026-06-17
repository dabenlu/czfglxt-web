import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { scheduler } from './utils/scheduler';
import { useDatabaseInit } from './hooks/useDatabase';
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
  const { isAuthenticated } = useAuthStore();
  const { isInitialized } = useDatabaseInit();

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

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return <>{children}</>;
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/" /> : <Login />
          } 
        />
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
          path="/contract-templates" 
          element={
            <ProtectedRoute>
              <Layout>
                <ContractTemplates />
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
          path="/meter-reading" 
          element={
            <ProtectedRoute>
              <Layout>
                <MeterReading />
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
