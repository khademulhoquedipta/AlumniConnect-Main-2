import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isAuthLoading = useAppStore((state) => state.isAuthLoading);
  const location = useLocation();

  // 1. Show professional loading state while validating token on startup
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-2xl bg-[#1a365d] text-white flex items-center justify-center shadow-md mb-6 animate-pulse">
          <GraduationCap className="w-9 h-9" />
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-5 h-5 border-2 border-[#1a365d] border-t-transparent rounded-full animate-spin" />
          <span className="font-serif-display font-bold text-lg text-slate-900">
            AlumniConnect
          </span>
        </div>
        <p className="text-xs text-slate-500 font-medium">
          Verifying session credentials...
        </p>
      </div>
    );
  }

  // 2. Redirect unauthenticated users to /login and preserve destination in location state
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Render children or router Outlet
  return children ? <>{children}</> : <Outlet />;
};
