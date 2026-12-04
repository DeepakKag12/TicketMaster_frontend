import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { CATALOG_CATEGORIES } from './catalog-filters';

/**
 * Horizontal category tile bar inspired by BookMyShow category discovery.
 */
export function CategoryTiles({ activeCategory }: { activeCategory?: string }) {
  return (
    <section aria-label="Browse categories">
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
        {CATALOG_CATEGORIES.map((item) => {
          const Icon = item.icon;
          const active = activeCategory === item.value;
          return (
            <Link
              key={item.value}
              to={`/explore?category=${item.value}`}
              className={cn(
                'group flex flex-col items-start gap-2 rounded-card border p-3.5 transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card',
                active
                  ? 'bg-primary/10 border-primary text-foreground'
                  : 'hover:border-primary/40 bg-surface text-foreground',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-surface-muted text-primary group-hover:bg-primary group-hover:text-primary-foreground',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold leading-tight">{item.label}</p>
                <p className="hidden text-[11px] text-muted-foreground sm:block">{item.tagline}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
