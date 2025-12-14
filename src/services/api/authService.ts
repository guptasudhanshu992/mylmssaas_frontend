/**
 * Authentication service
 */

import { apiClient } from './apiClient';

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    tokens: {
      access_token: string;
      refresh_token: string;
      token_type: string;
    };
  };
  message: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

class AuthService {
  async register(data: RegisterData): Promise<AuthResponse> {
    return apiClient.post('/auth/register', data);
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    
    // Store tokens
    if (response.data.tokens) {
      localStorage.setItem('access_token', response.data.tokens.access_token);
      localStorage.setItem('refresh_token', response.data.tokens.refresh_token);
    }
    
    return response;
  }

  async getCurrentUser(): Promise<{ success: boolean; data: User }> {
    return apiClient.get('/auth/me');
  }

  async updateProfile(data: Partial<User>): Promise<{ success: boolean; data: User }> {
    return apiClient.put('/auth/me', data);
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }
}

export const authService = new AuthService();
