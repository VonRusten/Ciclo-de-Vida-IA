import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import UseCaseForm from './pages/UseCaseForm';
import UseCaseDetail from './pages/UseCaseDetail';
import NormativeClassification from './pages/NormativeClassification';
import RiskAssessment from './pages/RiskAssessment';
import Documents from './pages/Documents';
import Organizations from './pages/Organizations';
import UsersAdmin from './pages/UsersAdmin';
import TechnicalDocumentation from './pages/TechnicalDocumentation';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Public Route Component (redirect if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      {/* Inventory */}
      <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
      <Route path="/inventory/new" element={<ProtectedRoute><UseCaseForm /></ProtectedRoute>} />
      <Route path="/inventory/:id" element={<ProtectedRoute><UseCaseDetail /></ProtectedRoute>} />
      <Route path="/inventory/:id/edit" element={<ProtectedRoute><UseCaseForm /></ProtectedRoute>} />

      {/* Normative Classification */}
      <Route path="/normative" element={<ProtectedRoute><NormativeClassification /></ProtectedRoute>} />

      {/* Technical Documentation */}
      <Route path="/documentation" element={<ProtectedRoute><TechnicalDocumentation /></ProtectedRoute>} />
      <Route path="/documentation/:id" element={<ProtectedRoute><TechnicalDocumentation /></ProtectedRoute>} />

      {/* Risk Assessment */}
      <Route path="/risk" element={<ProtectedRoute><RiskAssessment /></ProtectedRoute>} />
      <Route path="/risk/new" element={<ProtectedRoute><RiskAssessment /></ProtectedRoute>} />

      {/* Documents */}
      <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
      <Route path="/documents/generate" element={<ProtectedRoute><Documents /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/organizations" element={<ProtectedRoute requireAdmin><Organizations /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><UsersAdmin /></ProtectedRoute>} />

      {/* Default redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181B',
              border: '1px solid #27272A',
              color: '#FAFAFA',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
