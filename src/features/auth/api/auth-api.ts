import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';

export type AuthResponse = components['schemas']['AuthResponse'];
export type RegisterRequest = components['schemas']['RegisterRequest'];
export type LoginRequest = components['schemas']['LoginRequest'];
export type ForgotPasswordRequest = components['schemas']['ForgotPasswordRequest'];
export type ResetPasswordRequest = components['schemas']['ResetPasswordRequest'];
export type UpdateProfileRequest = components['schemas']['UpdateProfileRequest'];
export type UserProfileResponse = components['schemas']['UserProfileResponse'];
export type GenericMessageResponse = components['schemas']['GenericMessageResponse'];
export type RoleAreaSummaryResponse = components['schemas']['RoleAreaSummaryResponse'];

export const authApi = {
  register: (body: RegisterRequest) =>
    apiRequest<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: LoginRequest) =>
    apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  refresh: () => apiRequest<AuthResponse>('/auth/refresh', { method: 'POST' }),
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),
  logoutAll: () => apiRequest<void>('/auth/logout-all', { method: 'POST' }),
  forgotPassword: (body: ForgotPasswordRequest) =>
    apiRequest<GenericMessageResponse>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  resetPassword: (body: ResetPasswordRequest) =>
    apiRequest<GenericMessageResponse>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getMe: () => apiRequest<UserProfileResponse>('/users/me'),
  updateMe: (body: UpdateProfileRequest) =>
    apiRequest<UserProfileResponse>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  organizerSummary: () => apiRequest<RoleAreaSummaryResponse>('/organizer/summary'),
  adminOverview: () => apiRequest<RoleAreaSummaryResponse>('/admin/overview'),
};
