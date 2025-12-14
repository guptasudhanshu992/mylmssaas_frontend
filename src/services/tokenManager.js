/**
 * Token Manager
 * Manages JWT access tokens and refresh token logic
 * 
 * Security Notes:
 * - Access token is stored in localStorage
 * - Refresh token is stored as HTTP-Only cookie (managed by backend)
 * - Tokens are validated before use
 * - Automatic refresh on expiry
 */

const TOKEN_KEY = 'access_token';
const TOKEN_EXPIRY_KEY = 'token_expiry';
const REFRESH_RETRY_COUNT_KEY = 'refresh_retry_count';
const MAX_REFRESH_RETRIES = 3;
const IS_DEV = import.meta.env.DEV;

class TokenManager {
  constructor() {
    this.isRefreshing = false;
    this.refreshPromise = null;
  }
  /**
   * Set access token in storage
   * @param {string} token - JWT access token
   * @param {number|null} expiresIn - Token expiry in seconds (optional)
   */
  setAccessToken(token, expiresIn = null) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      
      // Calculate and store expiry time if provided
      if (expiresIn) {
        const expiryTime = Date.now() + (expiresIn * 1000);
        localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
      } else {
        // Try to extract expiry from JWT
        const expiry = this._extractExpiryFromToken(token);
        if (expiry) {
          localStorage.setItem(TOKEN_EXPIRY_KEY, expiry.toString());
        }
      }
      
      if (IS_DEV) {
        console.log('[TokenManager] Access token set successfully');
      }
    } catch (error) {
      console.error('[TokenManager] Failed to set access token:', error);
      throw new Error('Failed to store access token');
    }
  }

  /**
   * Get access token from storage
   * @returns {string|null} - Access token or null if not found
   */
  getAccessToken() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('[TokenManager] Failed to get access token:', error);
      return null;
    }
  }

  /**
   * Clear access token from storage
   */
  clearAccessToken() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_EXPIRY_KEY);
      this.resetRefreshRetryCount();
      
      if (IS_DEV) {
        console.log('[TokenManager] Access token cleared');
      }
    } catch (error) {
      console.error('[TokenManager] Failed to clear access token:', error);
    }
  }

  /**
   * Get current refresh retry count
   * @returns {number} - Current retry count
   */
  getRefreshRetryCount() {
    try {
      const count = localStorage.getItem(REFRESH_RETRY_COUNT_KEY);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Increment refresh retry count
   * @returns {number} - New retry count
   */
  incrementRefreshRetryCount() {
    try {
      const currentCount = this.getRefreshRetryCount();
      const newCount = currentCount + 1;
      localStorage.setItem(REFRESH_RETRY_COUNT_KEY, newCount.toString());
      
      if (IS_DEV) {
        console.log(`[TokenManager] Refresh retry count: ${newCount}/${MAX_REFRESH_RETRIES}`);
      }
      
      return newCount;
    } catch (error) {
      console.error('[TokenManager] Failed to increment retry count:', error);
      return 0;
    }
  }

  /**
   * Reset refresh retry count
   */
  resetRefreshRetryCount() {
    try {
      localStorage.removeItem(REFRESH_RETRY_COUNT_KEY);
    } catch (error) {
      console.error('[TokenManager] Failed to reset retry count:', error);
    }
  }

  /**
   * Check if max refresh retries exceeded
   * @returns {boolean} - True if max retries exceeded
   */
  isMaxRefreshRetriesExceeded() {
    return this.getRefreshRetryCount() >= MAX_REFRESH_RETRIES;
  }

  /**
   * Check if access token is expired
   * @returns {boolean} - True if token is expired or missing
   */
  isAccessTokenExpired() {
    const token = this.getAccessToken();
    if (!token) {
      return true;
    }

    const expiryTime = localStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiryTime) {
      // No expiry info, assume expired for safety
      return true;
    }

    const now = Date.now();
    const expiry = parseInt(expiryTime, 10);
    
    // Add 30 second buffer to refresh before actual expiry
    const isExpired = now >= (expiry - 30000);
    
    if (IS_DEV && isExpired) {
      console.log('[TokenManager] Access token expired or expiring soon');
    }
    
    return isExpired;
  }

  /**
   * Check if we have a valid access token
   * @returns {boolean} - True if token exists and is not expired
   */
  hasValidToken() {
    return this.getAccessToken() !== null && !this.isAccessTokenExpired();
  }

  /**
   * Get Authorization header value
   * @returns {string|null} - Bearer token header or null
   */
  getAuthorizationHeader() {
    const token = this.getAccessToken();
    return token ? `Bearer ${token}` : null;
  }

  /**
   * Extract expiry timestamp from JWT token
   * @private
   * @param {string} token - JWT token
   * @returns {number|null} - Expiry timestamp in milliseconds or null
   */
  _extractExpiryFromToken(token) {
    try {
      // JWT format: header.payload.signature
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      // Decode payload (base64url)
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      
      // JWT exp is in seconds, convert to milliseconds
      return payload.exp ? payload.exp * 1000 : null;
    } catch (error) {
      if (IS_DEV) {
        console.warn('[TokenManager] Failed to extract expiry from token:', error);
      }
      return null;
    }
  }

  /**
   * Get token payload without verification
   * @returns {object|null} - Token payload or null
   */
  getTokenPayload() {
    const token = this.getAccessToken();
    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload;
    } catch (error) {
      console.error('[TokenManager] Failed to decode token payload:', error);
      return null;
    }
  }

  /**
   * Get user ID from token
   * @returns {string|null} - User ID or null
   */
  getUserId() {
    const payload = this.getTokenPayload();
    return payload?.sub || null;
  }

  /**
   * Get user role from token
   * @returns {string|null} - User role or null
   */
  getUserRole() {
    const payload = this.getTokenPayload();
    return payload?.role || null;
  }

  /**
   * Clear all authentication data
   */
  clearAll() {
    this.clearAccessToken();
    // Note: Refresh token cookie will be cleared by backend on logout
    
    if (IS_DEV) {
      console.log('[TokenManager] All tokens cleared');
    }
  }
}

// Export singleton instance
export default new TokenManager();
