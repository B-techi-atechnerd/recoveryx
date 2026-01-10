import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DCADashboard from './pages/DCADashboard';
import ManagerDashboard from './pages/ManagerDashboard'; // New Manager Dashboard
import AuditLogsPage from './pages/AuditLogsPage';
import CaseRegistry from './pages/CaseRegistry'; // New File (Code below)
import AgentsList from './pages/AgentsList';     // New File (Code below)
import ErrorBoundary from './components/ErrorBoundary';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Security: Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect based on their actual role if they try to access wrong area
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'DCA_MANAGER') return <Navigate to="/manager/dashboard" replace />;
    return <Navigate to="/dca/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* --- Public Auth Routes --- */}
            <Route path="/admin/login" element={<Login role="ADMIN" />} />
            <Route path="/dca/login" element={<Login role="DCA" />} />

            {/* --- ADMIN ROUTES --- */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRole="ADMIN">
                <ErrorBoundary>
                  <AdminDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } />

            {/* Redirect old path to new path */}
            <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />

            <Route path="/admin/cases" element={
              <ProtectedRoute allowedRole="ADMIN">
                <CaseRegistry />
              </ProtectedRoute>
            } />

            <Route path="/admin/agents" element={
              <ProtectedRoute allowedRole="ADMIN">
                <AgentsList />
              </ProtectedRoute>
            } />

            <Route path="/admin/logs" element={
              <ProtectedRoute allowedRole="ADMIN">
                <AuditLogsPage />
              </ProtectedRoute>
            } />

            <Route path="/admin/managers" element={
              <ProtectedRoute allowedRole="ADMIN">
                <ErrorBoundary>
                  <AdminDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } />

            {/* --- MANAGER ROUTES --- */}
            <Route path="/manager/login" element={<Login role="DCA_MANAGER" />} />
            <Route path="/manager/dashboard" element={
              <ProtectedRoute allowedRole="DCA_MANAGER">
                <ErrorBoundary>
                  <ManagerDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } />

            <Route path="/manager/agents" element={
              <ProtectedRoute allowedRole="DCA_MANAGER">
                <AgentsList />
              </ProtectedRoute>
            } />

            <Route path="/manager/cases" element={
              <ProtectedRoute allowedRole="DCA_MANAGER">
                <CaseRegistry />
              </ProtectedRoute>
            } />

            {/* --- DCA ROUTES --- */}
            <Route path="/dca/dashboard" element={
              <ProtectedRoute allowedRole="DCA">
                <ErrorBoundary>
                  <DCADashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } />

            {/* --- FALLBACK --- */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;