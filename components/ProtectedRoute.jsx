'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import apiClient from '@/utils/apiClient';

const ProtectedRoute = ({ children, redirectTo = '/login' }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while still loading authentication state
    if (isLoading) return;

    // If not authenticated, redirect to login page
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Additional token expiration check
    const checkTokenValidity = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push(redirectTo);
        return;
      }

      try {
        const response = await apiClient.get('/api/auth/verify');

        if (!response.ok) {
          // Token is expired or invalid, clear it and redirect
          localStorage.removeItem('token');
          router.push(redirectTo);
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('token');
        router.push(redirectTo);
      }
    };

    // Only check token validity if we think we're authenticated
    if (isAuthenticated) {
      checkTokenValidity();
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra xác thực...</p>
        </div>
      </div>
    );
  }

  // Don't render children if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  // Render protected content if authenticated
  return <>{children}</>;
};

export default ProtectedRoute;