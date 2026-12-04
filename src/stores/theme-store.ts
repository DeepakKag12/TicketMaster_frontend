import { create } from 'zustand';

export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'showpass-color-scheme';

function readStoredPreference(): ThemePreference {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') {
      return val;
    }
  } catch {
    // ignore storage blocked
  }
  return 'system';
}

function applySchemeMeta(pref: ThemePreference): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = pref === 'system' ? 'light dark' : pref;
  if (meta) {
    meta.setAttribute('content', content);
  }
}

export function resolveRenderedScheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

interface ThemeState {
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
  toggleQuick: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  preference: readStoredPreference(),
  setPreference: (pref) => {
    try {
      if (pref === 'system') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, pref);
      }
    } catch {
      // ignore storage errors
    }
    applySchemeMeta(pref);
    set({ preference: pref });
  },
  toggleQuick: () => {
    const currentRendered = resolveRenderedScheme(get().preference);
    const target: ThemePreference = currentRendered === 'dark' ? 'light' : 'dark';
    const systemDark =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const systemRendered = systemDark ? 'dark' : 'light';
    get().setPreference(target === systemRendered ? 'system' : target);
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      const next = readStoredPreference();
      applySchemeMeta(next);
      useThemeStore.setState({ preference: next });
    }
  });
}
