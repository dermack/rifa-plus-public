// src/routes/ProtectedRoute.jsx
import { useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import React from 'react';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const { logout } = useAuth();
  const location = useLocation();

  if (!token) {
    logout();
    return <Navigate to="/" replace />;
  }

  return React.cloneElement(children, { locationState: location.state });
}

export default ProtectedRoute;
