'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/utils/apiClient';

export const useAuthGuard = (redirectTo = '/login') => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while still loading
    if (isLoading) return;

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Check if token is expired by trying to verify it
    const checkTokenExpiration = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push(redirectTo);
        return;
      }

      try {
        const response = await apiClient.get('/api/auth/verify');

        if (!response.ok) {
          // Token is expired or invalid
          localStorage.removeItem('token');
          router.push(redirectTo);
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('token');
        router.push(redirectTo);
      }
    };

    // Only check token expiration if we think we're authenticated
    if (isAuthenticated) {
      checkTokenExpiration();
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return {
    isAuthenticated,
    isLoading,
    user
  };
};

// Hook specifically for pages that should redirect authenticated users away (like login page)
export const useGuestGuard = (redirectTo = '/') => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while still loading
    if (isLoading) return;

    // If authenticated, redirect away from guest-only pages
    if (isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return {
    isAuthenticated,
    isLoading
  };
};