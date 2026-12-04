import { Globe, Heart, Music2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PosterCard } from '@/components/ui/poster-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAttractionDetail } from '@/features/catalog/hooks/use-catalog';
import { useFavoriteIds, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';
import { cn } from '@/lib/utils';

export function AttractionDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: attraction, isLoading, isError, refetch } = useAttractionDetail(slug);
  const { isFavorited } = useFavoriteIds();
  const { toggle, isPending } = useToggleFavorite();

  usePageMeta({
    title: attraction?.name ?? 'Artist & Team',
    description: attraction?.bio,
    image: attraction?.imageUrl,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8">
        <Skeleton className="h-60 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-card" />
      </div>
    );
  }

  if (isError || !attraction) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <ErrorState title="Artist or team not found" onRetry={() => refetch()} />
      </div>
    );
  }

  const isFollowing = isFavorited('ATTRACTION', attraction.id) || attraction.following;
  const socialEntries = Object.entries(attraction.socialLinks ?? {});

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src={attraction.bannerUrl || attraction.imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover opacity-30 blur-sm"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/60"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-9 sm:flex-row sm:items-end">
          <img
            src={attraction.imageUrl}
            alt={attraction.name}
            className="h-32 w-32 shrink-0 rounded-full border-2 border-white/25 object-cover shadow-elevated sm:h-40 sm:w-40"
          />

          <div className="min-w-0 flex-1 space-y-3">
            <Badge className="bg-primary text-primary-foreground">{attraction.primaryGenre}</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {attraction.name}
            </h1>
            <p className="max-w-2xl text-sm text-slate-200">{attraction.bio}</p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                disabled={isPending}
                onClick={() =>
                  toggle({
                    targetType: 'ATTRACTION',
                    targetId: attraction.id,
                    title: attraction.name,
                    slug: attraction.slug,
                    subtitle: attraction.primaryGenre,
                    imageUrl: attraction.imageUrl,
                    currentlyFavorited: isFollowing,
                  })
                }
                aria-pressed={isFollowing}
              >
                <Heart
                  className={cn('h-4 w-4', isFollowing && 'fill-white text-white')}
                  aria-hidden="true"
                />
                {isFollowing ? 'Following' : 'Follow'} •{' '}
                {attraction.followerCount.toLocaleString('en-IN')}
              </Button>

              {socialEntries.map(([network, url]) => (
                <a
                  key={network}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="capitalize">{network}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-4 px-4">
        <h2 className="font-display text-xl font-bold text-foreground">
          Upcoming Dates ({attraction.upcomingEvents.length})
        </h2>
        {attraction.upcomingEvents.length === 0 ? (
          <EmptyState
            icon={<Music2 className="h-6 w-6 text-primary" aria-hidden="true" />}
            title="No upcoming dates scheduled yet"
            description="Follow this artist to track future India tour announcements."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {attraction.upcomingEvents.map((event) => (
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
      </div>
    </div>
  );
}
