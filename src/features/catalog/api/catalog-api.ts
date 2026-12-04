import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';

export type CityDto = components['schemas']['CityDto'];
export type HomeFeedResponse = components['schemas']['HomeFeedResponse'];
export type EventPageResponse = components['schemas']['EventPageResponse'];
export type EventDetailResponse = components['schemas']['EventDetailResponse'];
export type AttractionDetailResponse = components['schemas']['AttractionDetailResponse'];
export type VenueDetailResponse = components['schemas']['VenueDetailResponse'];
export type SearchSuggestResponse = components['schemas']['SearchSuggestResponse'];
export type AttractionPageResponse = components['schemas']['AttractionPageResponse'];
export type VenuePageResponse = components['schemas']['VenuePageResponse'];
export type EventCategory = components['schemas']['EventCategory'];

export interface EventFilterParams {
  q?: string;
  city?: string;
  category?: string;
  genre?: string;
  language?: string;
  dateFrom?: string;
  dateTo?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  cursor?: string;
  limit?: number;
}

function toQueryString(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

function normalizeIsoInstant(raw: string | undefined, endOfDay: boolean): string | undefined {
  if (!raw) return undefined;
  if (raw.includes('T')) return raw;
  const suffix = endOfDay ? 'T23:59:59+05:30' : 'T00:00:00+05:30';
  const dt = new Date(`${raw}${suffix}`);
  return Number.isNaN(dt.getTime()) ? undefined : dt.toISOString();
}

export const catalogApi = {
  listCities: () => apiRequest<CityDto[]>('/cities'),
  getHomeFeed: (city?: string) => apiRequest<HomeFeedResponse>(`/home${toQueryString({ city })}`),
  listEvents: (params: EventFilterParams) =>
    apiRequest<EventPageResponse>(
      `/events${toQueryString({
        q: params.q,
        city: params.city,
        category: params.category,
        genre: params.genre,
        language: params.language,
        dateFrom: normalizeIsoInstant(params.dateFrom, false),
        dateTo: normalizeIsoInstant(params.dateTo, true),
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        sort: params.sort,
        cursor: params.cursor,
        limit: params.limit,
      })}`,
    ),
  getEventDetail: (slug: string) => apiRequest<EventDetailResponse>(`/events/${slug}`),
  getAttractionDetail: (slug: string) =>
    apiRequest<AttractionDetailResponse>(`/attractions/${slug}`),
  getVenueDetail: (slug: string) => apiRequest<VenueDetailResponse>(`/venues/${slug}`),
  suggest: (q: string, city?: string) =>
    apiRequest<SearchSuggestResponse>(`/search/suggest${toQueryString({ q, city })}`),
  searchAttractions: (q: string, cursor?: string, limit = 20) =>
    apiRequest<AttractionPageResponse>(
      `/search/attractions${toQueryString({ q: q || ' ', cursor, limit })}`,
    ),
  searchVenues: (q: string, city?: string, cursor?: string, limit = 20) =>
    apiRequest<VenuePageResponse>(
      `/search/venues${toQueryString({ q: q || ' ', city, cursor, limit })}`,
    ),
};
