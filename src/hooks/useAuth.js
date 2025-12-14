/**
 * Auth Hook
 * Manages authentication state with token manager integration
 * 
 * Features:
 * - Checks token validity on app load
 * - Attempts token refresh if expired (max 3 attempts)
 * - isLoggedIn based on valid token existence
 */

import { useState, useEffect } from 'react';
import tokenManager from '../services/tokenManager';
import apiClient from '../services/apiClient';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Logout function needs to be defined before useEffect
  const logout = async () => {
    try {
      // Call logout endpoint to clear backend session
      await apiClient.logout();
    } catch (error) {
      console.error('[useAuth] Logout API call failed:', error);
    }
    
    // Clear all local storage and reset state
    tokenManager.clearAccessToken();
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      const token = tokenManager.getAccessToken();
      
      if (!token) {
        setLoading(false);
        return;
      }

      // Check if token is expired
      if (tokenManager.isAccessTokenExpired()) {
        // Check if max retries exceeded
        if (tokenManager.isMaxRefreshRetriesExceeded()) {
          console.log('[useAuth] Max refresh retries exceeded, logging out...');
          await logout();
          setLoading(false);
          return;
        }

        // Try to refresh token
        try {
          await apiClient.refreshAccessToken();
          tokenManager.resetRefreshRetryCount(); // Reset on success
          
          // Token refreshed successfully, load user data
          const userData = localStorage.getItem('user');
          if (userData) {
            setUser(JSON.parse(userData));
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error('[useAuth] Failed to refresh token on init:', error);
          tokenManager.incrementRefreshRetryCount();
          
          // Check if we've hit max retries
          if (tokenManager.isMaxRefreshRetriesExceeded()) {
            await logout();
          }
        }
      } else {
        // Token is valid, load user data
        const userData = localStorage.getItem('user');
        if (userData) {
          try {
            setUser(JSON.parse(userData));
            setIsAuthenticated(true);
          } catch (error) {
            console.error('[useAuth] Failed to parse user data:', error);
            await logout();
          }
        }
      }
      
      setLoading(false);
    };

    initAuth();
  }, []);

  const refreshAuth = async () => {
    try {
      await apiClient.refreshAccessToken();
      tokenManager.resetRefreshRetryCount(); // Reset on success
      
      // Token refreshed, re-check auth state
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('[useAuth] Failed to refresh auth:', error);
      tokenManager.incrementRefreshRetryCount();
      
      if (tokenManager.isMaxRefreshRetriesExceeded()) {
        logout();
      }
    }
  };

  const login = (userData) => {
    // Token is already stored by apiClient.login()
    // Reset retry count on successful login
    tokenManager.resetRefreshRetryCount();
    
    // Store user data and update state
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  // Computed property: isLoggedIn - use isAuthenticated as primary source of truth
  const isLoggedIn = isAuthenticated;

  return {
    user,
    isAuthenticated,
    isLoggedIn, // New computed property
    loading,
    login,
    logout,
    updateUser,
    refreshAuth, // Expose for manual refresh if needed
  };
};
