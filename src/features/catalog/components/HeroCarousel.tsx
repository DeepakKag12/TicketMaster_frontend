import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Flame, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { EventSummary } from '@/components/ui/poster-card';
import { formatInr, formatShowDate } from '@/lib/utils';

interface HeroCarouselProps {
  events: EventSummary[];
}

/**
 * Full-bleed responsive hero spotlight carousel for top promoted events in the selected city.
 */
export function HeroCarousel({ events }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = events.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const current = events[safeIndex];
  if (!current) return null;

  const prevSlide = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const nextSlide = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative overflow-hidden rounded-2xl border bg-slate-950 text-white shadow-elevated"
    >
      <div className="relative min-h-[290px] sm:min-h-[340px] lg:min-h-[380px]">
        <img
          src={current.bannerUrl || current.posterUrl}
          alt={current.title}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-55 transition-opacity duration-500"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/35"
          aria-hidden="true"
        />

        <div className="relative z-10 grid items-center gap-6 px-5 py-7 sm:px-8 sm:py-10 md:grid-cols-[1fr_auto]">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary text-primary-foreground">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {current.category}
              </Badge>
              {current.highDemand && (
                <Badge className="bg-amber-400 text-slate-950">
                  <Flame className="h-3 w-3" aria-hidden="true" />
                  High Demand
                </Badge>
              )}
              <span className="text-xs font-medium text-slate-300">
                {current.genre} • {current.language}
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {current.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-200 sm:text-sm">
              {current.nextShowtimeStart && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  {formatShowDate(current.nextShowtimeStart)}
                </span>
              )}
              {(current.primaryVenueName || current.primaryCityName) && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  {[current.primaryVenueName, current.primaryCityName].filter(Boolean).join(', ')}
                </span>
              )}
              {typeof current.minPriceMinorUnits === 'number' && (
                <span className="font-semibold text-emerald-300">
                  From {formatInr(current.minPriceMinorUnits)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="shadow-md">
                <Link to={`/events/${current.slug}`}>
                  {current.status === 'ON_SALE' ? 'Get Tickets' : 'View Event Details'}
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <Link to={`/explore?category=${current.category}`}>Browse {current.category}</Link>
              </Button>
            </div>
          </div>

          <Link
            to={`/events/${current.slug}`}
            className="hidden aspect-[3/4] w-44 shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-elevated transition-transform duration-200 hover:scale-[1.02] md:block lg:w-48"
            tabIndex={-1}
          >
            <img src={current.posterUrl} alt="" className="h-full w-full object-cover" />
          </Link>
        </div>

        {count > 1 && (
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-slate-950/60 px-5 py-2.5 backdrop-blur-sm sm:px-8">
            <div className="flex items-center gap-2" role="tablist" aria-label="Featured slides">
              {events.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={`Show slide ${idx + 1}: ${item.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    idx === safeIndex ? 'w-7 bg-rose-400' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous featured event"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next featured event"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
