import { api, setToken, clearToken } from './api';
import type { AuthResponse, MeResponse, ApiMessageResponse, MyRoleRequestsResponse } from '@/types';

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

export async function submitRoleRequestApi(requested_role: 'organizer' | 'gate_staff', reason: string): Promise<any> {
  return api.post<any>('/role-requests', { requested_role, reason });
}

export async function getMyRoleRequestsApi(): Promise<MyRoleRequestsResponse> {
  return api.get<MyRoleRequestsResponse>('/role-requests/my');
}

export async function updateRoleRequestApi(id: number, action: 'approve' | 'reject'): Promise<any> {
  return api.post<any>(`/admin/role-requests/${id}`, { action });
}
