/**
 * Protected Route Component
 * Happy MPM CMS
 * 
 * Protects admin routes from unauthorized access
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Check mode for correct login path
const isStandalone = process.env.REACT_APP_MODE === 'admin';
const loginPath = isStandalone ? '/login' : '/admin/login';

const ProtectedRoute = ({ 
  children, 
  // ค่าเริ่มต้น: อนุญาตทุก role ที่มีอยู่ (ยกเว้น anonymous)
  requiredRoles = ['admin', 'editor', 'marketing', 'branch_manager', 'viewer'] 
}) => {
  const { isAuthenticated, loading, profile, hasRole } = useAuth();
  const location = useLocation();

  // Show loading while checking auth - but with timeout (max 1 second)
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-spinner"></div>
        <p>กำลังตรวจสอบสิทธิ์...</p>
      </div>
    );
  }
  
  // If loading takes too long, show error (fallback)
  // This is handled by AuthContext timeout

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Check role permission
  if (profile && !hasRole(requiredRoles)) {
    return (
      <div className="admin-unauthorized">
        <h1>⛔ ไม่มีสิทธิ์เข้าถึง</h1>
        <p>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        <p>Role ของคุณ: <strong>{profile.role}</strong></p>
        <p>Role ที่ต้องการ: <strong>{requiredRoles.join(', ')}</strong></p>
        <button onClick={() => window.history.back()}>
          ← กลับ
        </button>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

