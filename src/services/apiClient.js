/**
 * API Client
 * Centralized HTTP client for all backend API calls
 * 
 * Features:
 * - Automatic token attachment for protected routes
 * - Token refresh on expiry
 * - Request/response interceptors
 * - Consistent error handling
 * - Development logging
 */

import tokenManager from './tokenManager';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
const IS_DEV = import.meta.env.DEV;

class ApiClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
    this.isRefreshing = false;
    this.refreshSubscribers = [];
    this.tokenCheckInterval = null;
    
    // Auto-start token refresh timer if user is already logged in
    if (tokenManager.getAccessToken()) {
      this.startTokenRefreshTimer();
    }
  }

  /**
   * Start periodic token check for proactive refresh
   * Checks every 30 seconds and refreshes token if it will expire soon
   */
  startTokenRefreshTimer() {
    // Clear any existing interval
    this.stopTokenRefreshTimer();
    
    // Check token every 30 seconds
    this.tokenCheckInterval = setInterval(async () => {
      const token = tokenManager.getAccessToken();
      if (token && tokenManager.isAccessTokenExpired()) {
        if (IS_DEV) {
          console.log('[ApiClient] Periodic check: Token expired or expiring soon, refreshing...');
        }
        try {
          await this._handleTokenRefresh();
          if (IS_DEV) {
            console.log('[ApiClient] Proactive token refresh successful');
          }
        } catch (error) {
          console.error('[ApiClient] Proactive token refresh failed:', error);
        }
      }
    }, 30000); // Check every 30 seconds
    
    if (IS_DEV) {
      console.log('[ApiClient] Token refresh timer started (30s interval)');
    }
  }

  /**
   * Stop periodic token check
   */
  stopTokenRefreshTimer() {
    if (this.tokenCheckInterval) {
      clearInterval(this.tokenCheckInterval);
      this.tokenCheckInterval = null;
      
      if (IS_DEV) {
        console.log('[ApiClient] Token refresh timer stopped');
      }
    }
  }

  /**
   * Build URL with query parameters
   * @private
   */
  _buildUrl(url, params) {
    if (!params || Object.keys(params).length === 0) {
      return url;
    }
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `${url}?${queryString}` : url;
  }

  /**
   * Make HTTP request
   * @param {string} method - HTTP method
   * @param {string} url - Endpoint URL (relative to baseURL)
   * @param {object|null} data - Request body data
   * @param {object} config - Additional configuration
   * @returns {Promise<any>} - Response data
   */
  async request(method, url, data = null, config = {}) {
    // Build URL with query params if provided
    const urlWithParams = this._buildUrl(url, config.params);
    const fullURL = `${this.baseURL}${urlWithParams}`;
    const headers = {
      ...config.headers,
    };

    // Set Content-Type for non-FormData requests
    if (!(data instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    // Add authorization header if available
    if (config.requiresAuth !== false) {
      const authHeader = tokenManager.getAuthorizationHeader();
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }
    }

    const requestOptions = {
      method,
      headers,
      credentials: 'include', // Include cookies for refresh token
    };

    if (data && method !== 'GET' && method !== 'HEAD') {
      if (data instanceof FormData) {
        requestOptions.body = data;
      } else {
        requestOptions.body = JSON.stringify(data);
      }
    }

    if (IS_DEV) {
      console.log(`[ApiClient] ${method} ${urlWithParams}`, data || '');
    }

    try {
      // Proactively refresh token if expired before making request
      if (config.requiresAuth !== false && !config._isRetry && tokenManager.getAccessToken() && tokenManager.isAccessTokenExpired()) {
        if (IS_DEV) {
          console.log('[ApiClient] Token expired, proactively refreshing before request...');
        }
        
        const refreshed = await this._handleTokenRefresh();
        if (refreshed) {
          // Update auth header with new token
          const newAuthHeader = tokenManager.getAuthorizationHeader();
          if (newAuthHeader) {
            requestOptions.headers['Authorization'] = newAuthHeader;
          }
        }
      }

      const response = await fetch(fullURL, requestOptions);
      
      // Handle token expiry and refresh
      if (response.status === 401 && config.requiresAuth !== false && !config._isRetry) {
        if (IS_DEV) {
          console.log('[ApiClient] Token expired, attempting refresh...');
        }

        // Check if max retries exceeded
        if (tokenManager.isMaxRefreshRetriesExceeded()) {
          if (IS_DEV) {
            console.log('[ApiClient] Max refresh retries exceeded, forcing logout...');
          }
          tokenManager.clearAccessToken();
          throw new ApiError('Session expired. Please login again.', 401, 'MAX_RETRIES_EXCEEDED');
        }
        
        const refreshed = await this._handleTokenRefresh();
        
        if (refreshed) {
          // Reset retry count on successful refresh
          tokenManager.resetRefreshRetryCount();
          // Retry original request with new token
          return this.request(method, url, data, { ...config, _isRetry: true });
        } else {
          // Increment retry count on refresh failure
          const retryCount = tokenManager.incrementRefreshRetryCount();
          
          if (retryCount >= 3) {
            // Max retries exceeded, clear all tokens
            tokenManager.clearAccessToken();
            throw new ApiError('Session expired. Please login again.', 401, 'TOKEN_EXPIRED');
          }
          
          throw new ApiError('Failed to refresh session. Please try again.', 401, 'REFRESH_FAILED');
        }
      }

      // Parse response
      const responseData = await this._parseResponse(response);

      // Handle non-2xx responses
      if (!response.ok) {
        throw new ApiError(
          responseData.message || responseData.detail || 'Request failed',
          response.status,
          responseData.error_code
        );
      }

      if (IS_DEV) {
        console.log(`[ApiClient] ${method} ${url} - Success`, responseData);
      }

      return responseData;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      // Network or other errors
      console.error(`[ApiClient] ${method} ${url} - Error:`, error);
      throw new ApiError(
        error.message || 'Network error occurred',
        0,
        'NETWORK_ERROR'
      );
    }
  }

  /**
   * Parse response based on content type
   * @private
   */
  async _parseResponse(response) {
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    const text = await response.text();
    return text || null;
  }

  /**
   * Handle token refresh
   * @private
   * @returns {Promise<boolean>} - True if refresh successful
   */
  async _handleTokenRefresh() {
    // Prevent multiple simultaneous refresh requests
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.refreshSubscribers.push(resolve);
      });
    }

    this.isRefreshing = true;

    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Send refresh token cookie
      });

      if (!response.ok) {
        throw new Error('Refresh failed');
      }

      const data = await response.json();
      const newAccessToken = data.data?.access_token || data.access_token;

      if (!newAccessToken) {
        throw new Error('No access token in refresh response');
      }

      // Update stored token
      tokenManager.setAccessToken(newAccessToken);

      // Notify waiting requests
      this.refreshSubscribers.forEach((callback) => callback(true));
      this.refreshSubscribers = [];

      if (IS_DEV) {
        console.log('[ApiClient] Token refreshed successfully');
      }

      return true;
    } catch (error) {
      console.error('[ApiClient] Token refresh failed:', error);
      
      // Notify waiting requests of failure
      this.refreshSubscribers.forEach((callback) => callback(false));
      this.refreshSubscribers = [];

      return false;
    } finally {
      this.isRefreshing = false;
    }
  }

  // Convenience methods
  async get(url, config = {}) {
    return this.request('GET', url, null, config);
  }

  async post(url, data, config = {}) {
    return this.request('POST', url, data, config);
  }

  async put(url, data, config = {}) {
    return this.request('PUT', url, data, config);
  }

  async patch(url, data, config = {}) {
    return this.request('PATCH', url, data, config);
  }

  async delete(url, config = {}) {
    return this.request('DELETE', url, null, config);
  }

  // =========================
  // Authentication Endpoints
  // =========================

  /**
   * Register new user
   * @param {object} userData - User registration data
   * @returns {Promise<object>} - User and token data
   */
  async registerUser(userData) {
    const response = await this.post('/auth/register', {
      full_name: userData.fullName,
      email: userData.email.toLowerCase(),
      password: userData.password,
      role: userData.role || 'student',
    }, { requiresAuth: false });

    // Extract and store access token
    const accessToken = response.data?.access_token;

    if (accessToken) {
      tokenManager.setAccessToken(accessToken);
      this.startTokenRefreshTimer();
    }

    // Refresh token is handled via HTTP-Only cookie
    // No need to store it in JavaScript

    return response.data;
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<object>} - User and token data
   */
  async login(email, password) {
    const response = await this.post('/auth/login', {
      email: email.toLowerCase(),
      password,
    }, { requiresAuth: false });

    // Extract and store access token
    const accessToken = response.data?.access_token;

    if (accessToken) {
      tokenManager.setAccessToken(accessToken);
      this.startTokenRefreshTimer();
    }

    return response.data;
  }

  /**
   * Admin login
   * @param {string} email - Admin email
   * @param {string} password - Admin password
   * @returns {Promise<object>} - Admin user and token data
   */
  async adminLogin(email, password) {
    const response = await this.post('/auth/admin/login', {
      email: email.toLowerCase(),
      password,
    }, { requiresAuth: false });

    // Extract and store access token
    const accessToken = response.data?.access_token;

    if (accessToken) {
      tokenManager.setAccessToken(accessToken);
      this.startTokenRefreshTimer();
    }

    return response.data;
  }

  /**
   * Logout user
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      this.stopTokenRefreshTimer();
      await this.post('/auth/logout', {});
    } catch (error) {
      console.error('[ApiClient] Logout request failed:', error);
    } finally {
      // Always clear local tokens
      tokenManager.clearAll();
    }
  }

  /**
   * Refresh access token
   * @returns {Promise<object>} - New token data
   */
  async refreshAccessToken() {
    const response = await this.post('/auth/refresh', {}, { requiresAuth: false });
    
    const accessToken = response.data?.access_token;
    if (accessToken) {
      tokenManager.setAccessToken(accessToken);
    }

    return response.data;
  }

  // =========================
  // OAuth Endpoints
  // =========================

  /**
   * Get OAuth login URL
   * @param {string} provider - OAuth provider (google, github, linkedin)
   * @returns {Promise<object>} - Auth URL and provider info
   */
  async getOAuthLoginUrl(provider) {
    const response = await this.get(`/auth/oauth/${provider}/login`, { requiresAuth: false });
    return response.data || response;
  }

  /**
   * Complete OAuth callback
   * @param {string} provider - OAuth provider
   * @param {string} code - Authorization code
   * @returns {Promise<object>} - User data and tokens
   */
  async oauthCallback(provider, code) {
    const response = await this.post(
      `/auth/oauth/${provider}/callback?code=${code}`,
      {},
      { requiresAuth: false }
    );
    
    // Store access token
    if (response.data?.access_token) {
      tokenManager.setAccessToken(response.data.access_token);
    }
    
    return response.data || response;
  }

  // =========================
  // Profile Endpoints
  // =========================

  /**
   * Get current user profile
   * @returns {Promise<object>} - User profile data
   */
  async getProfile() {
    const response = await this.get('/profile');
    return response.data || response;
  }

  /**
   * Update user profile
   * @param {object} profileData - Profile update data
   * @returns {Promise<object>} - Updated profile
   */
  async updateProfile(profileData) {
    const response = await this.put('/profile', profileData);
    return response.data || response;
  }

  // =========================
  // Admin Endpoints
  // =========================

  /**
   * Get all users (admin only)
   * @param {number} skip - Pagination skip
   * @param {number} limit - Pagination limit
   * @returns {Promise<array>} - List of users
   */
  async getUsers(skip = 0, limit = 100) {
    return this.get(`/admin/users?skip=${skip}&limit=${limit}`);
  }

  /**
   * Get user by ID (admin only)
   * @param {number} userId - User ID
   * @returns {Promise<object>} - User data
   */
  async getUser(userId) {
    return this.get(`/admin/users/${userId}`);
  }

  /**
   * Update user (admin only)
   * @param {number} userId - User ID
   * @param {object} userData - Update data
   * @returns {Promise<object>} - Updated user
   */
  async updateUser(userId, userData) {
    const response = await this.put(`/admin/users/${userId}`, userData);
    return response.data || response;
  }

  /**
   * Delete user (admin only)
   * @param {number} userId - User ID
   * @returns {Promise<void>}
   */
  async deleteUser(userId) {
    return this.delete(`/admin/users/${userId}`);
  }

  /**
   * Get analytics stats (admin only)
   * @returns {Promise<array>} - Analytics statistics
   */
  async getAnalyticsStats() {
    return this.get('/admin/analytics/stats');
  }

  // =========================
  // Course Endpoints
  // =========================

  /**
   * Get all courses
   * @returns {Promise<array>} - List of courses
   */
  async getCourses() {
    return this.get('/courses');
  }

  /**
   * Get course by ID
   * @param {number} courseId - Course ID
   * @returns {Promise<object>} - Course data
   */
  async getCourse(courseId) {
    return this.get(`/courses/${courseId}`);
  }
}

/**
 * Custom API Error class
 */
class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// Export singleton instance
const apiClient = new ApiClient();
export default apiClient;
export { ApiError };
