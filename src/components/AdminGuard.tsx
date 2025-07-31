import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';
import { PageLoader } from './PageLoader';

interface AdminGuardProps {
  component: React.ComponentType<any>;
  fallbackPath?: string;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ 
  component: Component, 
  fallbackPath = '/dashboard' 
}) => {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageLoader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to={fallbackPath} replace />;
  }

  return <Component />;
};

interface RequireAdminProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RequireAdmin: React.FC<RequireAdminProps> = ({ 
  children, 
  fallback = null 
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (user?.role !== 'admin') {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};