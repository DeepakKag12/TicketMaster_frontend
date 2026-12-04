import { useMemo, useState } from 'react';
import {
  Accessibility,
  AlertCircle,
  Car,
  Clock,
  Heart,
  Info,
  MapPin,
  Share2,
  Ticket,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePill } from '@/components/ui/date-pill';
import { ErrorState } from '@/components/ui/error-state';
import { PosterCard } from '@/components/ui/poster-card';
import { SectionCarousel } from '@/components/ui/section-carousel';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBanner } from '@/components/ui/status-banner';
import { VenueMap } from '@/features/catalog/components/VenueMap';
import { useEventDetail } from '@/features/catalog/hooks/use-catalog';
import { useFavoriteIds, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';
import { cn, formatInr, formatShowDate, formatShowTime } from '@/lib/utils';
import { useToastStore } from '@/stores/toast-store';

function toDateKey(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

function getDateParts(iso: string, timeZone: string) {
  const dt = new Date(iso);
  return {
    dayShort: new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone }).format(dt),
    dateNum: new Intl.DateTimeFormat('en-IN', { day: '2-digit', timeZone }).format(dt),
    monthShort: new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone }).format(dt),
  };
}

export function EventDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: event, isLoading, isError, refetch } = useEventDetail(slug);
  const { isFavorited } = useFavoriteIds();
  const { toggle } = useToggleFavorite();
  const pushToast = useToastStore((s) => s.push);
  const [selectedDateKey, setSelectedDateKey] = useState<string>('ALL');

  usePageMeta({
    title: event?.title ?? 'Event Details',
    description: event?.description,
    image: event?.posterUrl,
  });

  const dateOptions = useMemo(() => {
    if (!event) return [];
    const seen = new Map<string, { dayShort: string; dateNum: string; monthShort: string }>();
    for (const venue of event.showtimesByVenue) {
      const tz = venue.timezone || 'Asia/Kolkata';
      for (const slot of venue.showtimes) {
        const key = toDateKey(slot.startTime, tz);
        if (!seen.has(key)) {
          seen.set(key, getDateParts(slot.startTime, tz));
        }
      }
    }
    return Array.from(seen.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, parts]) => ({ key, ...parts }));
  }, [event]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast({ variant: 'success', title: 'Event link copied to clipboard' });
    } catch {
      pushToast({ variant: 'info', title: window.location.href });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <ErrorState
          title="Event could not be loaded"
          description="It may have been removed or the slug is invalid."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const saved = isFavorited('EVENT', event.id);
  const primaryVenue = event.showtimesByVenue[0];
  const filteredVenues = event.showtimesByVenue
    .map((venue) => {
      const tz = venue.timezone || 'Asia/Kolkata';
      const slots =
        selectedDateKey === 'ALL'
          ? venue.showtimes
          : venue.showtimes.filter((s) => toDateKey(s.startTime, tz) === selectedDateKey);
      return { ...venue, showtimes: slots };
    })
    .filter((v) => v.showtimes.length > 0);

  return (
    <div className="space-y-8 pb-10">
      {/* Blurred Event Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src={event.bannerUrl || event.posterUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover opacity-30 blur-md"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/60"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 md:flex-row md:items-end">
          <div className="aspect-[3/4] w-40 shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-elevated sm:w-52">
            <img src={event.posterUrl} alt={event.title} className="h-full w-full object-cover" />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary text-primary-foreground">{event.category}</Badge>
              <Badge className="bg-white/15 text-white">{event.genre}</Badge>
              <Badge className="bg-white/15 text-white">{event.language}</Badge>
              {event.ageRating && (
                <Badge className="bg-white/15 text-white">Age {event.ageRating}</Badge>
              )}
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-4xl">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-rose-300" aria-hidden="true" />
                {event.durationMins} mins
              </span>
              {primaryVenue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  {primaryVenue.name}, {primaryVenue.cityName}
                </span>
              )}
              {event.priceRange && (
                <span className="font-semibold text-emerald-300">
                  {formatInr(event.priceRange.minMinorUnits)} –{' '}
                  {formatInr(event.priceRange.maxMinorUnits)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg">
                <a href="#showtimes">Select Showtime</a>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  toggle({
                    targetType: 'EVENT',
                    targetId: event.id,
                    title: event.title,
                    slug: event.slug,
                    subtitle: primaryVenue?.name ?? event.genre,
                    imageUrl: event.posterUrl,
                    currentlyFavorited: saved,
                  })
                }
                aria-pressed={saved}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <Heart
                  className={cn('h-4 w-4', saved && 'fill-rose-500 text-rose-500')}
                  aria-hidden="true"
                />
                {saved ? 'Saved' : 'Save Event'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleShare}
                className="text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-8 px-4">
        {/* Status Banner + Ticket Limit Notice */}
        <div className="space-y-3">
          <StatusBanner status={event.status} onSaleAt={event.onSaleAt} />
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-surface px-4 py-2.5 text-xs text-muted-foreground">
            <Ticket className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-foreground">Ticket limit enforced:</strong> Max{' '}
              {event.ticketLimitPerOrder} tickets per order/account to ensure fair fan access.
            </span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            {/* Showtime Selector */}
            <section id="showtimes" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Venues & Showtimes
                </h2>
                <div className="flex items-center gap-4 text-[11px] font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Filling Fast
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Sold Out
                  </span>
                </div>
              </div>

              {/* Date Pill Strip */}
              {dateOptions.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedDateKey('ALL')}
                    aria-pressed={selectedDateKey === 'ALL'}
                    className={cn(
                      'shrink-0 rounded-lg border px-3.5 py-3 text-xs font-bold transition-colors',
                      selectedDateKey === 'ALL'
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'bg-surface text-foreground hover:bg-surface-muted',
                    )}
                  >
                    All Dates
                  </button>
                  {dateOptions.map((d) => (
                    <DatePill
                      key={d.key}
                      dayShort={d.dayShort}
                      dateNum={d.dateNum}
                      monthShort={d.monthShort}
                      active={selectedDateKey === d.key}
                      onClick={() => setSelectedDateKey(d.key)}
                    />
                  ))}
                </div>
              )}

              {/* Venues list */}
              <div className="space-y-4">
                {filteredVenues.length === 0 ? (
                  <div className="rounded-card border bg-surface p-6 text-center text-sm text-muted-foreground">
                    No showtimes listed for the selected date.
                  </div>
                ) : (
                  filteredVenues.map((venue) => {
                    const tz = venue.timezone || 'Asia/Kolkata';
                    return (
                      <div
                        key={venue.venueId}
                        className="space-y-4 rounded-card border bg-surface p-5 shadow-card"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <Link
                              to={`/venues/${venue.slug}`}
                              className="font-display text-base font-bold text-foreground hover:text-primary hover:underline"
                            >
                              {venue.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {venue.cityName} • {venue.address}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                            {venue.parkingInfo && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1">
                                <Car className="h-3 w-3 text-primary" aria-hidden="true" />
                                Parking
                              </span>
                            )}
                            {venue.accessibilityInfo && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1">
                                <Accessibility
                                  className="h-3 w-3 text-primary"
                                  aria-hidden="true"
                                />
                                Accessible
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          {venue.showtimes.map((slot) => {
                            const isSoldOut =
                              slot.availability === 'SOLD_OUT' || event.status === 'CANCELLED';
                            const isFast = slot.availability === 'FILLING_FAST';

                            const slotClasses = cn(
                              'flex min-w-[126px] flex-col items-start rounded-lg border px-3.5 py-2 text-left transition-colors',
                              isSoldOut
                                ? 'cursor-not-allowed border-slate-300/60 bg-surface-muted text-muted-foreground opacity-70'
                                : isFast
                                  ? 'border-amber-500/70 bg-amber-500/5 text-foreground hover:bg-amber-500/15'
                                  : 'border-emerald-500/70 bg-emerald-500/5 text-foreground hover:bg-emerald-500/15',
                            );

                            const content = (
                              <>
                                <span className="text-sm font-bold">
                                  {formatShowTime(slot.startTime, tz)}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {formatShowDate(slot.startTime, tz)}
                                </span>
                                <span
                                  className={cn(
                                    'mt-1 text-[11px] font-semibold',
                                    isSoldOut
                                      ? 'text-muted-foreground'
                                      : isFast
                                        ? 'text-amber-700 dark:text-amber-300'
                                        : 'text-emerald-700 dark:text-emerald-300',
                                  )}
                                >
                                  {isSoldOut
                                    ? 'Sold Out'
                                    : `${formatInr(slot.minPriceMinorUnits)} • ${
                                        isFast ? 'Filling Fast' : `${slot.availableSeats} left`
                                      }`}
                                </span>
                              </>
                            );

                            if (isSoldOut) {
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  disabled
                                  className={slotClasses}
                                >
                                  {content}
                                </button>
                              );
                            }

                            return (
                              <Link
                                key={slot.id}
                                to={`/showtimes/${slot.id}/seats`}
                                className={slotClasses}
                              >
                                {content}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Artists & Lineup */}
            {event.attractions.length > 0 && (
              <section className="space-y-3" aria-label="Featured lineup">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Featured Artists & Teams
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {event.attractions.map((artist) => (
                    <Link
                      key={artist.id}
                      to={`/attractions/${artist.slug}`}
                      className="flex items-center gap-3.5 rounded-card border bg-surface p-3.5 shadow-card transition-shadow hover:shadow-elevated"
                    >
                      <img
                        src={artist.imageUrl}
                        alt={artist.name}
                        className="h-14 w-14 shrink-0 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-foreground">
                          {artist.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{artist.primaryGenre}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* About & Important Policies */}
            <section className="space-y-4 rounded-card border bg-surface p-5 shadow-card">
              <h2 className="font-display text-lg font-bold text-foreground">About the Event</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>

              {(event.info || event.pleaseNote || event.accessibilityInfo) && (
                <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
                  {event.info && (
                    <div className="bg-surface-muted/60 rounded-lg p-3.5 text-xs">
                      <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                        <Info className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Event Info
                      </p>
                      <p className="text-muted-foreground">{event.info}</p>
                    </div>
                  )}
                  {event.pleaseNote && (
                    <div className="rounded-lg bg-amber-500/10 p-3.5 text-xs">
                      <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                        Please Note
                      </p>
                      <p className="text-muted-foreground">{event.pleaseNote}</p>
                    </div>
                  )}
                  {event.accessibilityInfo && (
                    <div className="bg-surface-muted/60 rounded-lg p-3.5 text-xs sm:col-span-2">
                      <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                        <Accessibility className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Accessibility
                      </p>
                      <p className="text-muted-foreground">{event.accessibilityInfo}</p>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right Venue Map & Info Sidebar */}
          <aside className="space-y-4">
            {primaryVenue && (
              <div className="space-y-3 lg:sticky lg:top-32">
                <h2 className="font-display text-base font-bold text-foreground">Venue Location</h2>
                <VenueMap
                  name={primaryVenue.name}
                  address={primaryVenue.address}
                  latitude={primaryVenue.latitude}
                  longitude={primaryVenue.longitude}
                />
                {primaryVenue.parkingInfo && (
                  <div className="rounded-card border bg-surface p-4 text-xs text-muted-foreground">
                    <p className="font-semibold text-foreground">Parking & Arrival</p>
                    <p className="mt-1">{primaryVenue.parkingInfo}</p>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Related Events */}
        {event.relatedEvents.length > 0 && (
          <SectionCarousel title="You Might Also Like">
            {event.relatedEvents.map((rel) => (
              <PosterCard
                key={rel.id}
                event={rel}
                isFavorited={isFavorited('EVENT', rel.id)}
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
        )}
      </div>
    </div>
  );
}
