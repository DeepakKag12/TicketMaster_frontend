import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Calendar, MapPin, Mic2, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSearchSuggest } from '@/features/catalog/hooks/use-catalog';
import { useCityStore } from '@/stores/city-store';

interface FlatSuggestion {
  key: string;
  label: string;
  subtitle?: string | null;
  type: 'EVENT' | 'ATTRACTION' | 'VENUE';
  to: string;
}

export function HeaderSearchBar() {
  const navigate = useNavigate();
  const citySlug = useCityStore((s) => s.citySlug);
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(rawQuery), 180);
    return () => window.clearTimeout(timer);
  }, [rawQuery]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const suggestQuery = useSearchSuggest(debouncedQuery, citySlug);

  const flatItems = useMemo<FlatSuggestion[]>(() => {
    const data = suggestQuery.data;
    if (!data) return [];
    return [
      ...data.events.map((e) => ({
        key: `e-${e.id}`,
        label: e.label,
        subtitle: e.subtitle,
        type: 'EVENT' as const,
        to: `/events/${e.slug}`,
      })),
      ...data.attractions.map((a) => ({
        key: `a-${a.id}`,
        label: a.label,
        subtitle: a.subtitle,
        type: 'ATTRACTION' as const,
        to: `/attractions/${a.slug}`,
      })),
      ...data.venues.map((v) => ({
        key: `v-${v.id}`,
        label: v.label,
        subtitle: v.subtitle,
        type: 'VENUE' as const,
        to: `/venues/${v.slug}`,
      })),
    ];
  }, [suggestQuery.data]);

  const submitSearch = () => {
    setOpen(false);
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      navigate('/explore');
      return;
    }
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open || flatItems.length === 0) {
      if (e.key === 'Escape') setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      const selected = flatItems[activeIndex];
      if (selected) {
        e.preventDefault();
        setOpen(false);
        navigate(selected.to);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const renderGroup = (heading: string, items: FlatSuggestion[], Icon: typeof Calendar) => {
    if (items.length === 0) return null;
    return (
      <div className="py-1.5">
        <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {heading}
        </p>
        {items.map((item) => {
          const idx = flatItems.findIndex((f) => f.key === item.key);
          const highlighted = idx === activeIndex;
          return (
            <button
              key={item.key}
              type="button"
              role="option"
              aria-selected={highlighted}
              onClick={() => {
                setOpen(false);
                navigate(item.to);
              }}
              className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors ${
                highlighted
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-surface-muted'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.label}</p>
                {item.subtitle && (
                  <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <search>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
          className="relative flex items-center"
        >
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={rawQuery}
            onChange={(e) => {
              setRawQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => rawQuery.trim().length >= 2 && setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search concerts, Coldplay, IPL cricket, venues..."
            aria-label="Search events, artists, and venues"
            aria-expanded={open && debouncedQuery.trim().length >= 2}
            aria-controls="header-search-suggestions"
            spellCheck={false}
            autoCapitalize="none"
            className="h-10 w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-9 text-sm text-white placeholder:text-slate-300 focus-visible:bg-white focus-visible:text-slate-900 focus-visible:placeholder:text-slate-500"
          />
          {rawQuery && (
            <button
              type="button"
              onClick={() => {
                setRawQuery('');
                setDebouncedQuery('');
                setOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-2 rounded p-1 text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </form>
      </search>

      {open && debouncedQuery.trim().length >= 2 && (
        <div
          id="header-search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 top-12 z-50 max-h-[70vh] overflow-y-auto rounded-card border bg-surface text-foreground shadow-elevated"
        >
          {suggestQuery.isLoading ? (
            <p className="px-4 py-3 text-xs text-muted-foreground">Searching catalog...</p>
          ) : flatItems.length === 0 ? (
            <div className="px-4 py-4 text-center text-xs text-muted-foreground">
              No instant matches for “{debouncedQuery}”. Press Enter to search full catalog.
            </div>
          ) : (
            <div className="divide-y">
              {renderGroup(
                'Events',
                flatItems.filter((i) => i.type === 'EVENT'),
                Calendar,
              )}
              {renderGroup(
                'Artists & Teams',
                flatItems.filter((i) => i.type === 'ATTRACTION'),
                Mic2,
              )}
              {renderGroup(
                'Venues',
                flatItems.filter((i) => i.type === 'VENUE'),
                MapPin,
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
