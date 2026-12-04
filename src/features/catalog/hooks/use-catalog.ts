import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { catalogApi, type EventFilterParams } from '../api/catalog-api';

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: () => catalogApi.listCities(),
    staleTime: 15 * 60_000,
  });
}

export function useHomeFeed(citySlug?: string) {
  return useQuery({
    queryKey: ['home-feed', citySlug ?? 'all'],
    queryFn: () => catalogApi.getHomeFeed(citySlug),
    staleTime: 60_000,
  });
}

export function useInfiniteEvents(filters: Omit<EventFilterParams, 'cursor'>) {
  return useInfiniteQuery({
    queryKey: ['events', filters],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => catalogApi.listEvents({ ...filters, cursor: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.page.hasMore ? (lastPage.page.nextCursor ?? undefined) : undefined,
  });
}

export function useSearchSuggest(q: string, city?: string) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: ['search-suggest', trimmed, city ?? 'all'],
    queryFn: () => catalogApi.suggest(trimmed, city),
    enabled: trimmed.length >= 2,
    staleTime: 20_000,
  });
}

export function useEventDetail(slug: string | undefined) {
  return useQuery({
    queryKey: ['event-detail', slug],
    queryFn: () => catalogApi.getEventDetail(slug!),
    enabled: Boolean(slug),
  });
}

export function useAttractionDetail(slug: string | undefined) {
  return useQuery({
    queryKey: ['attraction-detail', slug],
    queryFn: () => catalogApi.getAttractionDetail(slug!),
    enabled: Boolean(slug),
  });
}

export function useVenueDetail(slug: string | undefined) {
  return useQuery({
    queryKey: ['venue-detail', slug],
    queryFn: () => catalogApi.getVenueDetail(slug!),
    enabled: Boolean(slug),
  });
}
