import { Drama, Film, Mic, Music, Trophy, Wrench } from 'lucide-react';
import type { EventCategory, EventFilterParams } from '@/features/catalog/api/catalog-api';

export interface CategoryTileItem {
  value: EventCategory;
  label: string;
  tagline: string;
  icon: typeof Music;
}

export const CATALOG_CATEGORIES: CategoryTileItem[] = [
  { value: 'CONCERTS', label: 'Concerts', tagline: 'Live tours & festivals', icon: Music },
  { value: 'SPORTS', label: 'Sports', tagline: 'Cricket, football & arenas', icon: Trophy },
  { value: 'COMEDY', label: 'Comedy', tagline: 'Stand-up specials', icon: Mic },
  { value: 'MOVIES', label: 'Movies', tagline: 'IMAX & premieres', icon: Film },
  { value: 'THEATRE', label: 'Theatre', tagline: 'Plays & musicals', icon: Drama },
  { value: 'WORKSHOPS', label: 'Workshops', tagline: 'Masterclasses & tech', icon: Wrench },
];

export const DATE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'weekend', label: 'This Weekend' },
  { id: 'next30', label: 'Next 30 Days' },
] as const;

export type DatePresetId = (typeof DATE_PRESETS)[number]['id'];

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Computes ISO date range strings (YYYY-MM-DD) for quick date preset chips.
 */
export function computeDatePresetRange(preset: DatePresetId): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (preset === 'today') {
    const d = toYmd(base);
    return { dateFrom: d, dateTo: d };
  }
  if (preset === 'tomorrow') {
    const t = new Date(base);
    t.setDate(t.getDate() + 1);
    const d = toYmd(t);
    return { dateFrom: d, dateTo: d };
  }
  if (preset === 'weekend') {
    const dow = base.getDay();
    const daysToSat = dow === 6 ? 0 : dow === 0 ? 0 : 6 - dow;
    const sat = new Date(base);
    sat.setDate(sat.getDate() + daysToSat);
    const sun = new Date(sat);
    if (dow !== 0) {
      sun.setDate(sat.getDate() + 1);
    }
    return { dateFrom: toYmd(sat), dateTo: toYmd(sun) };
  }
  const end = new Date(base);
  end.setDate(end.getDate() + 30);
  return { dateFrom: toYmd(base), dateTo: toYmd(end) };
}

export function countActiveFilters(filters: EventFilterParams): number {
  let count = 0;
  if (filters.category) count++;
  if (filters.language) count++;
  if (filters.genre) count++;
  if (filters.dateFrom || filters.dateTo) count++;
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) count++;
  return count;
}
