// services/auth.service.ts
import api from './api';

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export const AuthService = {
  login(data: LoginRequest) {
    return api.post('/User/login', data);
  },

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('refresh_token_expiry');
    localStorage.removeItem('user_usernameOrEmail');
    window.location.href = '/';
  },
};
