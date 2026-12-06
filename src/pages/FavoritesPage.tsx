import { useState } from 'react';
import { Heart, MapPin, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProtectedRoute } from '@/components/layout/RouteGuards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { FavoriteTargetType } from '@/features/favorites/api/favorites-api';
import { useFavorites, useToggleFavorite } from '@/features/favorites/hooks/use-favorites';
import { usePageMeta } from '@/lib/use-page-meta';

function targetHref(type: FavoriteTargetType, slug: string): string {
  if (type === 'ATTRACTION') return `/attractions/${slug}`;
  if (type === 'VENUE') return `/venues/${slug}`;
  return `/events/${slug}`;
}

export function FavoritesPage() {
  usePageMeta({ title: 'My Favorites & Followed' });
  const [filterType, setFilterType] = useState<'ALL' | FavoriteTargetType>('ALL');
  const { data, isLoading, isError, refetch } = useFavorites();
  const { toggle } = useToggleFavorite();

  const items = (data?.items ?? []).filter(
    (item) => filterType === 'ALL' || item.targetType === filterType,
  );

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Favorites & Following
            </h1>
            <p className="text-sm text-muted-foreground">
              Saved events, artists, teams, and venues synced to your ShowPass account.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/explore">Discover More</Link>
          </Button>
        </header>

        <Tabs
          value={filterType}
          onValueChange={(v) => setFilterType(v as 'ALL' | FavoriteTargetType)}
        >
          <TabsList>
            <TabsTrigger value="ALL">All</TabsTrigger>
            <TabsTrigger value="EVENT">Events</TabsTrigger>
            <TabsTrigger value="ATTRACTION">Artists</TabsTrigger>
            <TabsTrigger value="VENUE">Venues</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-card" />
            ))}
          </div>
        )}

        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<Heart className="h-6 w-6 text-primary" aria-hidden="true" />}
            title="No saved items in this view"
            description="Tap the heart icon on any concert, comedy show, artist, or stadium to save it here."
            action={
              <Button asChild>
                <Link to="/explore">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Explore Events
                </Link>
              </Button>
            }
          />
        )}

        {items.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={`${item.targetType}:${item.targetId}`}
                className="flex items-center gap-4 rounded-card border bg-surface p-4 shadow-card"
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary">
                    <MapPin className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <Badge variant="outline" className="mb-1 text-[10px]">
                    {item.targetType}
                  </Badge>
                  <Link
                    to={targetHref(item.targetType, item.slug)}
                    className="block truncate font-display text-sm font-bold text-foreground hover:text-primary hover:underline"
                  >
                    {item.title}
                  </Link>
                  {item.subtitle && (
                    <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${item.title} from favorites`}
                  onClick={() =>
                    toggle({
                      targetType: item.targetType,
                      targetId: item.targetId,
                      title: item.title,
                      slug: item.slug,
                      subtitle: item.subtitle,
                      imageUrl: item.imageUrl,
                      currentlyFavorited: true,
                    })
                  }
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-danger" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
