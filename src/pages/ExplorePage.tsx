import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Compass, MapPin, SlidersHorizontal, Users, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { FilterChip } from '@/components/ui/filter-chip';
import { PosterCard } from '@/components/ui/poster-card';
import { Select } from '@/components/ui/select';
import { PosterCardSkeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { catalogApi, type EventFilterParams } from '@/features/catalog/api/catalog-api';
import {
  computeDatePresetRange,
  countActiveFilters,
  DATE_PRESETS,
} from '@/features/catalog/components/catalog-filters';
import { FilterSidebar, MobileFilterSheet } from '@/features/catalog/components/FilterSidebar';
import { useCities, useInfiniteEvents } from '@/features/catalog/hooks/use-catalog';
import { useFavoriteIds, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr } from '@/lib/utils';

type ExploreTab = 'events' | 'attractions' | 'venues';

function parseNum(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const tabRaw = searchParams.get('tab');
  const activeTab: ExploreTab = tabRaw === 'attractions' || tabRaw === 'venues' ? tabRaw : 'events';

  const filters: EventFilterParams = useMemo(
    () => ({
      q: searchParams.get('q') || undefined,
      city: searchParams.get('city') || undefined,
      category: searchParams.get('category') || undefined,
      genre: searchParams.get('genre') || undefined,
      language: searchParams.get('language') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      minPrice: parseNum(searchParams.get('minPrice')),
      maxPrice: parseNum(searchParams.get('maxPrice')),
      sort: searchParams.get('sort') || 'popularity',
    }),
    [searchParams],
  );

  const patchParams = (patch: Partial<EventFilterParams> & { tab?: ExploreTab }) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(patch)) {
      if (val === undefined || val === '') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    const next = new URLSearchParams();
    if (filters.q) next.set('q', filters.q);
    if (activeTab !== 'events') next.set('tab', activeTab);
    setSearchParams(next);
  };

  const { data: cities = [] } = useCities();
  const eventsQuery = useInfiniteEvents(filters);
  const { isFavorited } = useFavoriteIds();
  const { toggle } = useToggleFavorite();

  const searchTerm = filters.q?.trim() ?? '';
  const attractionsQuery = useQuery({
    queryKey: ['search-attractions', searchTerm],
    queryFn: () => catalogApi.searchAttractions(searchTerm),
    enabled: activeTab === 'attractions' && searchTerm.length > 0,
  });

  const venuesQuery = useQuery({
    queryKey: ['search-venues', searchTerm, filters.city ?? 'ALL'],
    queryFn: () => catalogApi.searchVenues(searchTerm, filters.city),
    enabled: activeTab === 'venues' && searchTerm.length > 0,
  });

  usePageMeta({
    title: searchTerm
      ? `Results for "${searchTerm}"`
      : filters.category
        ? `${filters.category} Events`
        : 'Explore Live Events',
    description:
      'Search concerts, cricket matches, stand-up comedy, artists, and venues on ShowPass.',
  });

  const allEvents = useMemo(
    () => eventsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [eventsQuery.data],
  );
  const lastPage = eventsQuery.data?.pages[eventsQuery.data.pages.length - 1];
  const hasMore = Boolean(lastPage?.page.hasMore);

  const activeFilterCount = countActiveFilters(filters);

  const activeBadges: { label: string; onClear: () => void }[] = [];
  if (filters.q)
    activeBadges.push({ label: `"${filters.q}"`, onClear: () => patchParams({ q: undefined }) });
  if (filters.city) {
    const cityLabel = cities.find((c) => c.slug === filters.city)?.name ?? filters.city;
    activeBadges.push({ label: cityLabel, onClear: () => patchParams({ city: undefined }) });
  }
  if (filters.category) {
    activeBadges.push({
      label: filters.category,
      onClear: () => patchParams({ category: undefined }),
    });
  }
  if (filters.language) {
    activeBadges.push({
      label: filters.language,
      onClear: () => patchParams({ language: undefined }),
    });
  }
  if (filters.genre) {
    activeBadges.push({ label: filters.genre, onClear: () => patchParams({ genre: undefined }) });
  }
  if (filters.dateFrom || filters.dateTo) {
    activeBadges.push({
      label: `${filters.dateFrom ?? '...'} to ${filters.dateTo ?? '...'}`,
      onClear: () => patchParams({ dateFrom: undefined, dateTo: undefined }),
    });
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const minTxt = filters.minPrice !== undefined ? formatInr(filters.minPrice) : '₹0';
    const maxTxt = filters.maxPrice !== undefined ? formatInr(filters.maxPrice) : 'Any';
    activeBadges.push({
      label: `${minTxt} – ${maxTxt}`,
      onClear: () => patchParams({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:py-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {searchTerm ? `Results for “${searchTerm}”` : 'Explore Live Experiences'}
            </h1>
            <p className="text-sm text-muted-foreground">
              Typo-tolerant search, instant availability status, and city filters.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'events' && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </Button>

                <label className="sr-only" htmlFor="explore-sort">
                  Sort results
                </label>
                <Select
                  id="explore-sort"
                  value={filters.sort ?? 'popularity'}
                  onChange={(e) => patchParams({ sort: e.target.value })}
                  className="h-9 w-44 text-xs"
                >
                  <option value="popularity">Sort: Popularity</option>
                  <option value="date">Sort: Soonest Date</option>
                  <option value="price_asc">Sort: Price Low to High</option>
                  <option value="price_desc">Sort: Price High to Low</option>
                </Select>
              </>
            )}
          </div>
        </div>

        {/* Quick Date Chips */}
        {activeTab === 'events' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              When:
            </span>
            {DATE_PRESETS.map((preset) => {
              const range = computeDatePresetRange(preset.id);
              const active = filters.dateFrom === range.dateFrom && filters.dateTo === range.dateTo;
              return (
                <FilterChip
                  key={preset.id}
                  label={preset.label}
                  active={active}
                  onClick={() =>
                    patchParams(active ? { dateFrom: undefined, dateTo: undefined } : range)
                  }
                />
              );
            })}
          </div>
        )}

        {/* Active removable filter chips */}
        {activeBadges.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeBadges.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.onClear}
                className="border-primary/30 bg-primary/10 hover:bg-primary/20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold text-primary"
              >
                <span>{b.label}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </header>

      <Tabs value={activeTab} onValueChange={(v) => patchParams({ tab: v as ExploreTab })}>
        <TabsList>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="attractions">Artists & Teams</TabsTrigger>
          <TabsTrigger value="venues">Venues</TabsTrigger>
        </TabsList>

        {/* TAB 1: EVENTS */}
        <TabsContent value="events">
          <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
            <FilterSidebar
              filters={filters}
              onPatchFilters={patchParams}
              onResetFilters={resetFilters}
              cities={cities}
            />

            <MobileFilterSheet
              open={mobileFiltersOpen}
              onClose={() => setMobileFiltersOpen(false)}
              filters={filters}
              onPatchFilters={patchParams}
              onResetFilters={resetFilters}
              cities={cities}
            />

            <div className="space-y-6">
              {eventsQuery.isLoading && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <PosterCardSkeleton key={idx} />
                  ))}
                </div>
              )}

              {eventsQuery.isError && (
                <ErrorState title="Could not load events" onRetry={() => eventsQuery.refetch()} />
              )}

              {!eventsQuery.isLoading && !eventsQuery.isError && allEvents.length === 0 && (
                <EmptyState
                  icon={<Compass className="h-6 w-6 text-primary" aria-hidden="true" />}
                  title="No matching events found"
                  description="Try clearing a filter or jump into our most active categories across India."
                  action={
                    <>
                      <Button type="button" onClick={resetFilters}>
                        Reset Filters
                      </Button>
                      <Button asChild variant="outline">
                        <Link to="/explore?category=CONCERTS">Concerts</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link to="/explore?category=SPORTS">Sports</Link>
                      </Button>
                    </>
                  }
                />
              )}

              {allEvents.length > 0 && (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                    {allEvents.map((event) => (
                      <PosterCard
                        key={event.id}
                        event={event}
                        isFavorited={isFavorited('EVENT', event.id)}
                        onToggleFavorite={(ev) =>
                          toggle({
                            targetType: 'EVENT',
                            targetId: ev.id,
                            title: ev.title,
                            slug: ev.slug,
                            subtitle: ev.primaryVenueName ?? ev.genre,
                            imageUrl: ev.posterUrl,
                            currentlyFavorited: isFavorited('EVENT', ev.id),
                          })
                        }
                      />
                    ))}
                  </div>

                  {hasMore && (
                    <div className="flex justify-center pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        isLoading={eventsQuery.isFetchingNextPage}
                        onClick={() => eventsQuery.fetchNextPage()}
                      >
                        Load More Events
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: ARTISTS */}
        <TabsContent value="attractions">
          {!searchTerm ? (
            <EmptyState
              icon={<Users className="h-6 w-6 text-primary" aria-hidden="true" />}
              title="Search for an artist or team"
              description='Type a performer or club name in the top search bar (e.g., "Coldplay", "Arijit", or "Mumbai Indians").'
            />
          ) : attractionsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-24 animate-pulse rounded-card bg-surface-muted" />
              ))}
            </div>
          ) : attractionsQuery.isError ? (
            <ErrorState onRetry={() => attractionsQuery.refetch()} />
          ) : (attractionsQuery.data?.items.length ?? 0) === 0 ? (
            <EmptyState
              title={`No artists found matching "${searchTerm}"`}
              description="Try a shorter spelling or browse all live events."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {attractionsQuery.data?.items.map((artist) => (
                <Link
                  key={artist.id}
                  to={`/attractions/${artist.slug}`}
                  className="flex items-center gap-4 rounded-card border bg-surface p-4 shadow-card transition-shadow hover:shadow-elevated"
                >
                  <img
                    src={artist.imageUrl}
                    alt={artist.name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-base font-bold text-foreground">
                      {artist.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">{artist.primaryGenre}</p>
                    {typeof artist.upcomingEventCount === 'number' && (
                      <Badge variant="outline" className="mt-1.5">
                        {artist.upcomingEventCount} upcoming shows
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 3: VENUES */}
        <TabsContent value="venues">
          {!searchTerm ? (
            <EmptyState
              icon={<MapPin className="h-6 w-6 text-primary" aria-hidden="true" />}
              title="Search for a stadium, theatre, or auditorium"
              description='Use the header search box to find venues like "Narendra Modi Stadium" or "Prithvi Theatre".'
            />
          ) : venuesQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-28 animate-pulse rounded-card bg-surface-muted" />
              ))}
            </div>
          ) : venuesQuery.isError ? (
            <ErrorState onRetry={() => venuesQuery.refetch()} />
          ) : (venuesQuery.data?.items.length ?? 0) === 0 ? (
            <EmptyState
              title={`No venues found matching "${searchTerm}"`}
              description="Try searching by venue name or city."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {venuesQuery.data?.items.map((venue) => (
                <Link
                  key={venue.id}
                  to={`/venues/${venue.slug}`}
                  className="flex flex-col justify-between gap-3 rounded-card border bg-surface p-4 shadow-card transition-shadow hover:shadow-elevated"
                >
                  <div>
                    <Badge variant="outline">{venue.cityName}</Badge>
                    <h2 className="mt-2 font-display text-base font-bold text-foreground">
                      {venue.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {venue.address}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-primary">
                    Capacity {venue.totalCapacity.toLocaleString('en-IN')}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
