import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hasSessionHint, useAuthStore } from '@/stores/auth-store';
import { useCityStore } from '@/stores/city-store';
import { useToastStore } from '@/stores/toast-store';
import {
  authApi,
  type LoginRequest,
  type RegisterRequest,
  type UpdateProfileRequest,
} from '../api/auth-api';

export function useAuthBootstrap() {
  const { setSession, clearSession, setHydrating } = useAuthStore();

  useEffect(() => {
    if (!hasSessionHint()) {
      setHydrating(false);
      return;
    }
    let active = true;
    authApi
      .refresh()
      .then((res) => {
        if (!active) return;
        setSession(res.accessToken, res.user);
      })
      .catch(() => {
        if (!active) return;
        clearSession();
      });
    return () => {
      active = false;
    };
  }, [setSession, clearSession, setHydrating]);
}

export function useAuthActions() {
  const queryClient = useQueryClient();
  const { setSession, setUser, clearSession } = useAuthStore();
  const selectCity = useCityStore((s) => s.selectCity);
  const pushToast = useToastStore((s) => s.push);

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    onSuccess: (res) => {
      setSession(res.accessToken, res.user);
      if (res.user.savedCitySlug && res.user.savedCityName) {
        selectCity(res.user.savedCitySlug, res.user.savedCityName);
      }
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      pushToast({ variant: 'success', title: `Welcome to ShowPass, ${res.user.fullName}!` });
    },
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: (res) => {
      setSession(res.accessToken, res.user);
      if (res.user.savedCitySlug && res.user.savedCityName) {
        selectCity(res.user.savedCitySlug, res.user.savedCityName);
      }
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      pushToast({ variant: 'success', title: `Signed in as ${res.user.fullName}` });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearSession();
      queryClient.removeQueries({ queryKey: ['favorites'] });
      pushToast({ variant: 'info', title: 'Signed out' });
    },
  });

  const logoutAllMutation = useMutation({
    mutationFn: () => authApi.logoutAll(),
    onSettled: () => {
      clearSession();
      queryClient.removeQueries({ queryKey: ['favorites'] });
      pushToast({ variant: 'info', title: 'Signed out of all sessions' });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (payload: UpdateProfileRequest) => authApi.updateMe(payload),
    onSuccess: (updated) => {
      setUser(updated);
      if (updated.savedCitySlug && updated.savedCityName) {
        selectCity(updated.savedCitySlug, updated.savedCityName);
      }
      pushToast({ variant: 'success', title: 'Profile updated' });
    },
  });

  return {
    registerMutation,
    loginMutation,
    logoutMutation,
    logoutAllMutation,
    updateProfileMutation,
  };
}
