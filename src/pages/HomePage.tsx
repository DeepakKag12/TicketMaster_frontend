import { Compass, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { PosterCard } from '@/components/ui/poster-card';
import { SectionCarousel } from '@/components/ui/section-carousel';
import { PosterCardSkeleton, Skeleton } from '@/components/ui/skeleton';
import { CategoryTiles } from '@/features/catalog/components/CategoryTiles';
import { HeroCarousel } from '@/features/catalog/components/HeroCarousel';
import { useCities, useHomeFeed } from '@/features/catalog/hooks/use-catalog';
import { useFavoriteIds, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';
import { useCityStore } from '@/stores/city-store';

function resolveShelfSeeAll(
  shelfId: string,
  category: string | undefined,
  citySlug: string,
): string {
  if (category) {
    return `/explore?category=${category}`;
  }
  if (shelfId === 'near-you' && citySlug) {
    return `/explore?city=${citySlug}&sort=date`;
  }
  if (shelfId === 'upcoming') {
    return '/explore?sort=date';
  }
  return '/explore?sort=popularity';
}

export function HomePage() {
  const { citySlug, cityName, openCityModal, selectCity } = useCityStore();
  const { data, isLoading, isError, refetch } = useHomeFeed(citySlug || undefined);
  const { data: cities } = useCities();
  const { isFavorited } = useFavoriteIds();
  const { toggle } = useToggleFavorite();

  usePageMeta({
    title: cityName ? `Live Events in ${cityName}` : 'Live Events Across India',
    description:
      'Book concerts, T20 cricket, stand-up comedy, theatre, IMAX films, and live workshops across India on ShowPass.',
  });

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-6 sm:space-y-10 sm:py-8">
      {/* City Personalization Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border bg-surface px-4 py-3 text-sm shadow-sm">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>
            Showing live picks for <strong className="font-semibold">{cityName}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {citySlug && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => selectCity('', 'All India')}
            >
              All India
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={openCityModal}>
            Change City
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-8">
          <Skeleton className="h-[320px] w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 rounded-card" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <PosterCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      )}

      {isError && (
        <ErrorState
          title="Could not load the home feed"
          description="Check that the ShowPass API is reachable and try again."
          onRetry={() => refetch()}
        />
      )}

      {data && (
        <>
          {data.hero.length > 0 && <HeroCarousel events={data.hero} />}

          <CategoryTiles />

          <div className="space-y-10">
            {data.shelves.map((shelf) => {
              if (shelf.events.length === 0) return null;
              return (
                <SectionCarousel
                  key={shelf.id}
                  title={shelf.title}
                  subtitle={shelf.subtitle}
                  seeAllTo={resolveShelfSeeAll(shelf.id, shelf.category, citySlug)}
                >
                  {shelf.events.map((event) => (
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
                </SectionCarousel>
              );
            })}
          </div>

          {/* Popular Cities Strip */}
          {cities && cities.length > 0 && (
            <section
              aria-label="Explore popular cities"
              className="rounded-card border bg-surface p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-foreground">
                    Live Shows Across India
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Switch cities to inspect local stadium concerts, arena matches, and theatre.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link to="/explore">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Browse Full Directory
                  </Link>
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {cities.map((c) => {
                  const selected = c.slug === citySlug;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectCity(c.slug, c.name)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'bg-surface-muted/60 hover:border-primary/40 text-foreground hover:bg-surface-muted'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
