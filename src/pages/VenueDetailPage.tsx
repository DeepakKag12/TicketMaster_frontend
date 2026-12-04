import { Accessibility, Car, Heart, MapPin, Users } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PosterCard } from '@/components/ui/poster-card';
import { Skeleton } from '@/components/ui/skeleton';
import { VenueMap } from '@/features/catalog/components/VenueMap';
import { useVenueDetail } from '@/features/catalog/hooks/use-catalog';
import { useFavoriteIds, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';
import { cn, formatInr } from '@/lib/utils';

export function VenueDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: venue, isLoading, isError, refetch } = useVenueDetail(slug);
  const { isFavorited } = useFavoriteIds();
  const { toggle, isPending } = useToggleFavorite();

  usePageMeta({
    title: venue?.name ?? 'Venue Details',
    description: venue
      ? `${venue.name} in ${venue.cityName} — seating tiers and upcoming shows.`
      : undefined,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }

  if (isError || !venue) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <ErrorState title="Venue could not be loaded" onRetry={() => refetch()} />
      </div>
    );
  }

  const isFollowing = isFavorited('VENUE', venue.id) || venue.following;

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-8">
      <header className="rounded-2xl border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{venue.cityName}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Capacity {venue.totalCapacity.toLocaleString('en-IN')}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {venue.name}
            </h1>
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{venue.address}</span>
            </p>
          </div>

          <Button
            type="button"
            disabled={isPending}
            variant={isFollowing ? 'default' : 'outline'}
            onClick={() =>
              toggle({
                targetType: 'VENUE',
                targetId: venue.id,
                title: venue.name,
                slug: venue.slug,
                subtitle: venue.cityName,
                currentlyFavorited: isFollowing,
              })
            }
            aria-pressed={isFollowing}
          >
            <Heart
              className={cn('h-4 w-4', isFollowing && 'fill-white text-white')}
              aria-hidden="true"
            />
            {isFollowing ? 'Following Venue' : 'Follow Venue'} •{' '}
            {venue.followerCount.toLocaleString('en-IN')}
          </Button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <VenueMap
            name={venue.name}
            address={venue.address}
            latitude={venue.latitude}
            longitude={venue.longitude}
            heightClassName="h-64"
          />

          <div className="space-y-4">
            {venue.parkingInfo && (
              <div className="bg-surface-muted/50 rounded-card border p-4 text-xs">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                  <Car className="h-4 w-4 text-primary" aria-hidden="true" />
                  Parking & Transit
                </p>
                <p className="text-muted-foreground">{venue.parkingInfo}</p>
              </div>
            )}
            {venue.accessibilityInfo && (
              <div className="bg-surface-muted/50 rounded-card border p-4 text-xs">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                  <Accessibility className="h-4 w-4 text-primary" aria-hidden="true" />
                  Accessibility
                </p>
                <p className="text-muted-foreground">{venue.accessibilityInfo}</p>
              </div>
            )}

            {venue.sections.length > 0 && (
              <div className="space-y-2 rounded-card border p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Seating Tiers & Standing Zones
                </p>
                <div className="space-y-2">
                  {venue.sections.map((sec) => (
                    <div
                      key={sec.id}
                      className="bg-surface-muted/50 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: sec.colorHex || '#4f46e5' }}
                          aria-hidden="true"
                        />
                        {sec.name}
                      </span>
                      <span className="font-semibold text-muted-foreground">
                        {formatInr(sec.basePriceMinorUnits)} •{' '}
                        {typeof sec.capacity === 'number'
                          ? `${sec.capacity.toLocaleString('en-IN')} seats`
                          : sec.kind}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-foreground">
          Upcoming Events at {venue.name} ({venue.upcomingEvents.length})
        </h2>
        {venue.upcomingEvents.length === 0 ? (
          <EmptyState
            title="No upcoming events at this venue"
            description="Follow this venue to hear when new tour dates or fixtures are scheduled."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {venue.upcomingEvents.map((event) => (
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
        )}
      </section>
    </div>
  );
}
