import { useId } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterChip } from '@/components/ui/filter-chip';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import type { EventFilterParams } from '@/features/catalog/api/catalog-api';
import {
  CATALOG_CATEGORIES,
  computeDatePresetRange,
  countActiveFilters,
  DATE_PRESETS,
} from './catalog-filters';

const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Bengali'];

const PRICE_TIERS = [
  { id: 'under-500', label: 'Under ₹500', min: undefined, max: 50000 },
  { id: '500-2000', label: '₹500 – ₹2,000', min: 50000, max: 200000 },
  { id: '2000-5000', label: '₹2,000 – ₹5,000', min: 200000, max: 500000 },
  { id: '5000-plus', label: '₹5,000+', min: 500000, max: undefined },
] as const;

interface FilterPanelProps {
  filters: EventFilterParams;
  onPatchFilters: (patch: Partial<EventFilterParams>) => void;
  onResetFilters: () => void;
  cities: { slug: string; name: string }[];
}

function FilterPanelContent({ filters, onPatchFilters, onResetFilters, cities }: FilterPanelProps) {
  const citySelectId = useId();
  const genreInputId = useId();
  const fromId = useId();
  const toId = useId();
  const activeCount = countActiveFilters(filters);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
            Filters {activeCount > 0 ? `(${activeCount})` : ''}
          </h2>
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {/* City filter */}
      <div className="space-y-1.5">
        <label htmlFor={citySelectId} className="block text-xs font-semibold text-foreground">
          City
        </label>
        <Select
          id={citySelectId}
          value={filters.city ?? ''}
          onChange={(e) => onPatchFilters({ city: e.target.value || undefined })}
        >
          <option value="">All India Cities</option>
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">Category</p>
        <div className="flex flex-wrap gap-1.5">
          {CATALOG_CATEGORIES.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <FilterChip
                key={cat.value}
                label={cat.label}
                active={active}
                onClick={() => onPatchFilters({ category: active ? undefined : cat.value })}
                onRemove={active ? () => onPatchFilters({ category: undefined }) : undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Languages */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">Language</p>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((lang) => {
            const active = filters.language?.toLowerCase() === lang.toLowerCase();
            return (
              <FilterChip
                key={lang}
                label={lang}
                active={active}
                onClick={() => onPatchFilters({ language: active ? undefined : lang })}
                onRemove={active ? () => onPatchFilters({ language: undefined }) : undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Date Range */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">Date Range</p>
        <div className="flex flex-wrap gap-1.5">
          {DATE_PRESETS.map((preset) => {
            const range = computeDatePresetRange(preset.id);
            const active = filters.dateFrom === range.dateFrom && filters.dateTo === range.dateTo;
            return (
              <FilterChip
                key={preset.id}
                label={preset.label}
                active={active}
                onClick={() =>
                  onPatchFilters(active ? { dateFrom: undefined, dateTo: undefined } : range)
                }
              />
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label htmlFor={fromId} className="block text-[11px] text-muted-foreground">
              From
            </label>
            <Input
              id={fromId}
              type="date"
              value={filters.dateFrom ?? ''}
              onChange={(e) => onPatchFilters({ dateFrom: e.target.value || undefined })}
              className="h-9 text-xs"
            />
          </div>
          <div>
            <label htmlFor={toId} className="block text-[11px] text-muted-foreground">
              To
            </label>
            <Input
              id={toId}
              type="date"
              value={filters.dateTo ?? ''}
              onChange={(e) => onPatchFilters({ dateTo: e.target.value || undefined })}
              className="h-9 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Price Tiers */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">Price Range (INR)</p>
        <div className="flex flex-wrap gap-1.5">
          {PRICE_TIERS.map((tier) => {
            const active = filters.minPrice === tier.min && filters.maxPrice === tier.max;
            return (
              <FilterChip
                key={tier.id}
                label={tier.label}
                active={active}
                onClick={() =>
                  onPatchFilters(
                    active
                      ? { minPrice: undefined, maxPrice: undefined }
                      : { minPrice: tier.min, maxPrice: tier.max },
                  )
                }
              />
            );
          })}
        </div>
      </div>

      {/* Genre */}
      <div className="space-y-1.5">
        <label htmlFor={genreInputId} className="block text-xs font-semibold text-foreground">
          Genre Tag
        </label>
        <Input
          id={genreInputId}
          type="text"
          placeholder="e.g. Pop, IPL T20, Stand-up"
          value={filters.genre ?? ''}
          onChange={(e) => onPatchFilters({ genre: e.target.value || undefined })}
          className="h-9 text-xs"
        />
      </div>
    </div>
  );
}

/**
 * Desktop persistent left filter sidebar for Explore/Search results.
 */
export function FilterSidebar(props: FilterPanelProps) {
  return (
    <aside
      aria-label="Search filters"
      className="hidden h-fit rounded-card border bg-surface p-5 shadow-card lg:sticky lg:top-32 lg:block"
    >
      <FilterPanelContent {...props} />
    </aside>
  );
}

/**
 * Mobile drawer sheet wrapper around the same URL-synced filter panel.
 */
export function MobileFilterSheet({
  open,
  onClose,
  ...panelProps
}: FilterPanelProps & { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Filter Events" side="right">
      <div className="space-y-6">
        <FilterPanelContent {...panelProps} />
        <Button type="button" className="w-full" onClick={onClose}>
          Show Results
        </Button>
      </div>
    </Sheet>
  );
}
