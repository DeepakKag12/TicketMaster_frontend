import { create } from 'zustand';
import type { components } from '@/lib/api-types.generated';
import { registerAccessTokenGetter } from '@/lib/api-client';

export type UserProfile = components['schemas']['UserProfileResponse'];
export type AuthModalMode = 'login' | 'register' | 'forgot';

interface AuthState {
  accessToken: string | null;
  user: UserProfile | null;
  isHydrating: boolean;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  pendingActionLabel: string | null;
  setSession: (accessToken: string, user: UserProfile) => void;
  setUser: (user: UserProfile) => void;
  clearSession: () => void;
  setHydrating: (hydrating: boolean) => void;
  openAuthModal: (mode?: AuthModalMode, pendingLabel?: string) => void;
  closeAuthModal: () => void;
}

const SESSION_HINT_KEY = 'showpass-has-session';

export function hasSessionHint(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isHydrating: hasSessionHint(),
  authModalOpen: false,
  authModalMode: 'login',
  pendingActionLabel: null,
  setSession: (accessToken, user) => {
    try {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } catch {
      // ignore storage blocked
    }
    set({ accessToken, user, isHydrating: false, authModalOpen: false, pendingActionLabel: null });
  },
  setUser: (user) => set({ user }),
  clearSession: () => {
    try {
      localStorage.removeItem(SESSION_HINT_KEY);
    } catch {
      // ignore storage blocked
    }
    set({ accessToken: null, user: null, isHydrating: false });
  },
  setHydrating: (isHydrating) => set({ isHydrating }),
  openAuthModal: (mode = 'login', pendingLabel) =>
    set({ authModalOpen: true, authModalMode: mode, pendingActionLabel: pendingLabel ?? null }),
  closeAuthModal: () => set({ authModalOpen: false, pendingActionLabel: null }),
}));

registerAccessTokenGetter(() => useAuthStore.getState().accessToken);
