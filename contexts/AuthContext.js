'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '@/utils/apiClient';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      // Verify token with server
      const response = await apiClient.get('/api/auth/verify');

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsAuthenticated(true);
      } else {
        // Token is invalid, remove it
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await apiClient.post('/api/auth/login', { username, password });

      const data = await response.json();

      if (response.ok) {
        // Store token in localStorage
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        // Handle different error scenarios with specific messages
        let errorMessage = 'Login failed';
        
        if (response.status === 401) {
          errorMessage = data.message || 'Invalid username or password';
        } else if (response.status === 400) {
          errorMessage = data.message || 'Please check your input and try again';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later';
        } else {
          errorMessage = data.message || 'Login failed';
        }
        
        return { success: false, message: errorMessage };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle different types of network errors
      let errorMessage = 'An unexpected error occurred';
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        errorMessage = 'Unable to connect to server. Please check your internet connection';
      } else if (error.message === 'Unauthorized - redirecting to login') {
        errorMessage = 'Session expired. Please try logging in again';
      } else if (error.name === 'AbortError') {
        errorMessage = 'Request timed out. Please try again';
      }
      
      return { success: false, message: errorMessage };
    }
  };

  const logout = () => {
    // Clear token from localStorage
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    
    // Redirect to login page
    window.location.href = '/login';
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};