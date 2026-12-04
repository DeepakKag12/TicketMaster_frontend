import { Flame, Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { components } from '@/lib/api-types.generated';
import { cn, formatInr, formatShowDate } from '@/lib/utils';
import { Badge } from './badge';

export type EventSummary = components['schemas']['EventSummaryDto'];

export function PosterCard({
  event,
  isFavorited = false,
  onToggleFavorite,
  className,
}: {
  event: EventSummary;
  isFavorited?: boolean;
  onToggleFavorite?: (event: EventSummary) => void;
  className?: string;
}) {
  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-card border bg-surface shadow-card transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-elevated',
        className,
      )}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-900">
        <Link to={`/events/${event.slug}`} className="block h-full w-full">
          <img
            src={event.posterUrl}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {event.highDemand && (
              <Badge className="bg-amber-500 text-slate-950 shadow-sm">
                <Flame className="h-3 w-3" aria-hidden="true" />
                High Demand
              </Badge>
            )}
            {event.status === 'SOLD_OUT' && (
              <Badge variant="default" className="bg-slate-900/85 text-white">
                Sold Out
              </Badge>
            )}
            {event.status === 'CANCELLED' && (
              <Badge variant="danger" className="bg-red-600 text-white">
                Cancelled
              </Badge>
            )}
            {event.status === 'POSTPONED' && (
              <Badge variant="warning" className="bg-amber-500 text-slate-950">
                Postponed
              </Badge>
            )}
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(event);
              }}
              aria-label={
                isFavorited
                  ? `Remove ${event.title} from favorites`
                  : `Save ${event.title} to favorites`
              }
              aria-pressed={isFavorited}
              className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-sm transition-transform duration-150 hover:scale-105 hover:bg-slate-950/85"
            >
              <Heart
                className={cn('h-4 w-4', isFavorited && 'fill-rose-500 text-rose-500')}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {event.nextShowtimeStart && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-3 pb-2.5 pt-8">
            <p className="text-xs font-semibold text-slate-100">
              {formatShowDate(event.nextShowtimeStart)}
            </p>
          </div>
        )}
      </div>

      <Link to={`/events/${event.slug}`} className="flex flex-1 flex-col gap-1 p-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
          {event.genre} • {event.language}
        </span>
        <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-foreground">
          {event.title}
        </h3>
        {event.primaryVenueName && (
          <p className="mt-auto flex items-center gap-1 pt-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {event.primaryVenueName}
              {event.primaryCityName ? `, ${event.primaryCityName}` : ''}
            </span>
          </p>
        )}
        {event.minPriceMinorUnits != null && (
          <p className="pt-0.5 text-xs font-semibold text-foreground">
            {formatInr(event.minPriceMinorUnits)} onwards
          </p>
        )}
      </Link>
    </article>
  );
}
