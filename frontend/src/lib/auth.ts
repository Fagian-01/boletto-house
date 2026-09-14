import { api, setToken, clearToken } from './api';
import type { AuthResponse, MeResponse, ApiMessageResponse } from '@/types';

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  const data = await api.post<AuthResponse>('/login', { email, password }, true);
  setToken(data.token);
  return data;
}

export async function registerApi(
  name: string,
  email: string,
  password: string,
  password_confirmation: string
): Promise<AuthResponse> {
  const data = await api.post<AuthResponse>(
    '/register',
    { name, email, password, password_confirmation },
    true
  );
  setToken(data.token);
  return data;
}

export async function logoutApi(): Promise<void> {
  try {
    await api.post<ApiMessageResponse>('/logout');
  } finally {
    clearToken();
  }
}

export async function getMeApi(): Promise<MeResponse> {
  return api.get<MeResponse>('/me');
}
