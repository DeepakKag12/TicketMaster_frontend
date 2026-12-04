import { useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionCarousel({
  title,
  subtitle,
  seeAllTo,
  children,
}: {
  title: string;
  subtitle?: string | null;
  seeAllTo?: string;
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.75, 280), behavior: 'smooth' });
  };

  return (
    <section className="space-y-3" aria-label={title}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-muted-foreground sm:text-sm">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border bg-surface text-foreground hover:bg-surface-muted"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border bg-surface text-foreground hover:bg-surface-muted"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              See all
            </Link>
          )}
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="grid auto-cols-[68%] grid-flow-col gap-4 overflow-x-auto pb-2 sm:auto-cols-[31%] lg:auto-cols-[19%]"
      >
        {children}
      </div>
    </section>
  );
}
