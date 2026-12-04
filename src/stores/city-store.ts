import { create } from 'zustand';
import { env } from '@/lib/env';

const CITY_STORAGE_KEY = 'showpass-city';

interface StoredCity {
  slug: string;
  name: string;
}

function loadStoredCity(): StoredCity | null {
  try {
    const raw = localStorage.getItem(CITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCity>;
    if (parsed.slug && parsed.name) {
      return { slug: parsed.slug, name: parsed.name };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

interface CityState {
  citySlug: string;
  cityName: string;
  hasChosenCity: boolean;
  cityModalOpen: boolean;
  selectCity: (slug: string, name: string) => void;
  openCityModal: () => void;
  closeCityModal: () => void;
}

const initialCity = loadStoredCity();

export const useCityStore = create<CityState>((set) => ({
  citySlug: initialCity?.slug ?? env.VITE_DEFAULT_CITY.toLowerCase(),
  cityName: initialCity?.name ?? env.VITE_DEFAULT_CITY,
  hasChosenCity: initialCity !== null,
  cityModalOpen: false,
  selectCity: (slug, name) => {
    try {
      localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify({ slug, name }));
    } catch {
      // ignore storage errors
    }
    set({ citySlug: slug, cityName: name, hasChosenCity: true, cityModalOpen: false });
  },
  openCityModal: () => set({ cityModalOpen: true }),
  closeCityModal: () => set({ cityModalOpen: false }),
}));
