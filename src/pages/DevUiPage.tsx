import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePill } from '@/components/ui/date-pill';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { FilterChip } from '@/components/ui/filter-chip';
import { Modal } from '@/components/ui/modal';
import { PosterCard, type EventSummary } from '@/components/ui/poster-card';
import { Sheet } from '@/components/ui/sheet';
import { PosterCardSkeleton } from '@/components/ui/skeleton';
import { StatusBanner } from '@/components/ui/status-banner';
import { env } from '@/lib/env';
import { usePageMeta } from '@/lib/use-page-meta';
import { useToastStore } from '@/stores/toast-store';

const SAMPLE_EVENT: EventSummary = {
  id: '00000000-0000-0000-0000-000000000001',
  title: 'Coldplay: Music of the Spheres World Tour India',
  slug: 'coldplay-mumbai-preview',
  category: 'CONCERTS',
  genre: 'Stadium Pop',
  language: 'English',
  posterUrl: `${env.VITE_API_BASE_URL}/assets/posters/concert-coldplay-1.svg`,
  status: 'ON_SALE',
  highDemand: true,
  popularityScore: 99,
  nextShowtimeStart: '2026-12-20T13:30:00Z',
  primaryVenueName: 'DY Patil Stadium',
  primaryCityName: 'Mumbai',
  primaryCitySlug: 'mumbai',
  minPriceMinorUnits: 250000,
  currency: 'INR',
};

export function DevUiPage() {
  usePageMeta({ title: 'UI Style Guide (/dev/ui)' });
  const pushToast = useToastStore((s) => s.push);
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [chipActive, setChipActive] = useState(true);

  return (
    <div className="mx-auto max-w-[1280px] space-y-10 px-4 py-8">
      <header className="space-y-1 border-b pb-4">
        <h1 className="font-display text-3xl font-extrabold">ShowTime UI Style Guide</h1>
        <p className="text-sm text-muted-foreground">
          Original Crimson Rose (#E23758) design tokens, typography hierarchy, and accessible
          primitives.
        </p>
      </header>

      {/* Swatches */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Color Tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          {[
            { name: 'Navy Header', cls: 'bg-navy text-white' },
            { name: 'Primary Crimson Rose', cls: 'bg-primary text-primary-foreground' },
            { name: 'Canvas Background', cls: 'bg-background border text-foreground' },
            { name: 'Surface Card', cls: 'bg-surface border text-foreground' },
            { name: 'Success Green', cls: 'bg-success text-white' },
            { name: 'Danger Red', cls: 'bg-danger text-white' },
          ].map((s) => (
            <div key={s.name} className={`rounded-card p-4 text-xs font-semibold ${s.cls}`}>
              {s.name}
            </div>
          ))}
        </div>
      </section>

      {/* Buttons & Badges */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Buttons, Badges & Interactive Controls</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button">Primary CTA</Button>
          <Button type="button" variant="secondary">
            Secondary
          </Button>
          <Button type="button" variant="outline">
            Outline
          </Button>
          <Button type="button" variant="ghost">
            Ghost
          </Button>
          <Button type="button" variant="destructive">
            Destructive
          </Button>
          <Button type="button" isLoading>
            Loading
          </Button>
          <Button type="button" variant="outline" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
          <Button type="button" variant="outline" onClick={() => setSheetOpen(true)}>
            Open Sheet
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              pushToast({ variant: 'success', title: 'Sample persistent toast notification' })
            }
          >
            Trigger Toast
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Badge>Default</Badge>
          <Badge variant="accent">Accent</Badge>
          <Badge variant="success">Available</Badge>
          <Badge variant="warning">Filling Fast</Badge>
          <Badge variant="danger">Sold Out / Error</Badge>
          <FilterChip
            label="Toggleable Chip"
            active={chipActive}
            onClick={() => setChipActive((v) => !v)}
            onRemove={() => setChipActive(false)}
          />
          <DatePill dayShort="SAT" dateNum="14" monthShort="DEC" active />
          <DatePill dayShort="SUN" dateNum="15" monthShort="DEC" />
        </div>
      </section>

      {/* Status Banners */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Event Status Banners</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <StatusBanner status="ON_SALE" />
          <StatusBanner status="OFF_SALE" onSaleAt={new Date(Date.now() + 90_000).toISOString()} />
          <StatusBanner status="SOLD_OUT" />
          <StatusBanner status="CANCELLED" />
        </div>
      </section>

      {/* Cards, Skeleton, Empty, Error */}
      <section className="grid gap-6 md:grid-cols-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">PosterCard</p>
          <PosterCard event={SAMPLE_EVENT} isFavorited onToggleFavorite={() => {}} />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">PosterCard Skeleton</p>
          <PosterCardSkeleton />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Empty State</p>
          <EmptyState
            icon={<Sparkles className="h-5 w-5 text-primary" />}
            title="Empty Placeholder"
            description="Standard empty state container."
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Error State</p>
          <ErrorState onRetry={() => {}} />
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Native Dialog Modal">
        <p className="text-sm text-muted-foreground">
          Built with native &lt;dialog&gt; and top-layer backdrop focus handling.
        </p>
      </Modal>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Mobile Filter Sheet">
        <p className="text-sm text-muted-foreground">
          Bottom / right responsive drawer built on native &lt;dialog&gt;.
        </p>
      </Sheet>
    </div>
  );
}
