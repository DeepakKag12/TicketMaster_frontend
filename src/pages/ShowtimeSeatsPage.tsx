import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Radio, Ticket, WifiOff } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { FilterChip } from '@/components/ui/filter-chip';
import { Skeleton } from '@/components/ui/skeleton';
import {
  demandApi,
  getStoredQueueToken,
  type PriceQuoteResponse,
} from '@/features/demand/api/demand-api';
import {
  seatmapApi,
  type HoldResponse,
  type SeatMapItemDto,
  type SeatSelectionMode,
  type SuggestedAlternativeDto,
} from '@/features/seatmap/api/seatmap-api';
import { ExpiredHoldModal } from '@/features/seatmap/components/ExpiredHoldModal';
import { HoldCountdownBanner } from '@/features/seatmap/components/HoldCountdownBanner';
import { SeatCanvasSvg } from '@/features/seatmap/components/SeatCanvasSvg';
import { SeatTraySidebar } from '@/features/seatmap/components/SeatTraySidebar';
import { SportsStadiumView } from '@/features/seatmap/components/SportsStadiumView';
import { WorkshopPassPicker } from '@/features/seatmap/components/WorkshopPassPicker';
import { useSeatRealtime } from '@/features/seatmap/hooks/use-seat-realtime';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr, formatShowDate, formatShowTime } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

function holdStorageKey(showtimeId: string): string {
  return `showpass-hold-${showtimeId}`;
}

function summarizeHoldItems(hold: HoldResponse): string {
  return hold.items
    .map((item) =>
      item.seatNumber && item.rowLabel
        ? `${item.sectionName} (${item.rowLabel}-${item.seatNumber})`
        : `${item.sectionName} × ${item.quantity}`,
    )
    .join(', ');
}

export function ShowtimeSeatsPage() {
  const { showtimeId = '' } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const pushToast = useToastStore((s) => s.push);

  const [mode, setMode] = useState<SeatSelectionMode>('MANUAL');
  const [targetQuantity, setTargetQuantity] = useState<number>(2);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [draftSeatIds, setDraftSeatIds] = useState<string[]>([]);
  const [bestTier, setBestTier] = useState<string>('');
  const [accessibleOnly, setAccessibleOnly] = useState<boolean>(false);
  const [allowSplit, setAllowSplit] = useState<boolean>(false);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | undefined>(undefined);
  const [gaSectionId, setGaSectionId] = useState<string>('');
  const [gaQty, setGaQty] = useState<number>(2);
  const [selectedStandId, setSelectedStandId] = useState<string | null>(null);
  const [activeHold, setActiveHold] = useState<HoldResponse | null>(null);
  const [expiredModalOpen, setExpiredModalOpen] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<SuggestedAlternativeDto[]>([]);
  const [promoError, setPromoError] = useState<string | null>(null);

  const seatMapQuery = useQuery({
    queryKey: ['seat-map', showtimeId],
    queryFn: () => seatmapApi.getSeatMap(showtimeId),
    enabled: Boolean(showtimeId),
  });

  const data = seatMapQuery.data;

  // High-demand waiting room gate: route to queue if not yet admitted
  useEffect(() => {
    if (!data || !showtimeId) return;
    if (
      data.showtime.isHighDemand &&
      !data.activeHold &&
      !activeHold &&
      !getStoredQueueToken(showtimeId)
    ) {
      navigate(`/showtimes/${showtimeId}/queue`, { replace: true });
    }
  }, [data, showtimeId, activeHold, navigate]);

  const quoteQuery = useQuery<PriceQuoteResponse>({
    queryKey: ['price-quote', showtimeId, mode, draftSeatIds.join(','), gaSectionId, gaQty],
    queryFn: () =>
      demandApi.quotePrice({
        showtimeId,
        seatIds: mode === 'MANUAL' ? draftSeatIds : undefined,
        sectionId: mode === 'GENERAL_ADMISSION' ? gaSectionId : undefined,
        quantity: mode === 'GENERAL_ADMISSION' ? gaQty : undefined,
      }),
    enabled:
      Boolean(showtimeId) &&
      !activeHold &&
      ((mode === 'MANUAL' && draftSeatIds.length > 0) ||
        (mode === 'GENERAL_ADMISSION' && Boolean(gaSectionId) && gaQty >= 1)),
  });
  const maxLimit = data
    ? Math.min(data.showtime.ticketLimitPerOrder, data.showtime.maxSeatsPerOrder)
    : 6;

  usePageMeta({
    title: data ? `Select Seats — ${data.showtime.eventTitle}` : 'Select Seats',
  });

  // Initialize default GA section & restore active hold from server or sessionStorage
  useEffect(() => {
    if (!data) return;
    const firstGa = data.sections.find((s) => s.kind === 'GENERAL_ADMISSION');
    if (firstGa && !gaSectionId) {
      setGaSectionId(firstGa.id);
    }
    if (targetQuantity > maxLimit) {
      setTargetQuantity(maxLimit);
    }

    if (data.activeHold) {
      setActiveHold(data.activeHold);
      try {
        sessionStorage.setItem(holdStorageKey(showtimeId), data.activeHold.holdToken);
      } catch {
        // ignore storage errors
      }
      return;
    }

    if (user && showtimeId) {
      try {
        const storedToken = sessionStorage.getItem(holdStorageKey(showtimeId));
        if (storedToken) {
          seatmapApi
            .getHold(storedToken)
            .then((hold) => {
              setActiveHold(hold);
            })
            .catch((err) => {
              sessionStorage.removeItem(holdStorageKey(showtimeId));
              if (err instanceof ApiError && err.status === 410) {
                setExpiredModalOpen(true);
              }
            });
        }
      } catch {
        // ignore storage errors
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.showtime.showtimeId, data?.activeHold?.holdToken, user?.id]);

  const activeHoldSeatSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of activeHold?.items ?? []) {
      if (item.seatId) set.add(item.seatId);
    }
    return set;
  }, [activeHold]);

  const draftSet = useMemo(() => new Set(draftSeatIds), [draftSeatIds]);

  const handleStolenDraftSeats = useCallback((stolenIds: string[]) => {
    const stolenSet = new Set(stolenIds);
    setDraftSeatIds((prev) => prev.filter((id) => !stolenSet.has(id)));
  }, []);

  const { connectionStatus } = useSeatRealtime({
    showtimeId,
    activeHoldSeatIds: activeHoldSeatSet,
    draftSeatIds: draftSet,
    onDraftSeatStolen: handleStolenDraftSeats,
  });

  const seatById = useMemo(
    () => new Map((data?.seats ?? []).map((s) => [s.seatId, s])),
    [data?.seats],
  );

  const selectedSeats = useMemo(
    () => draftSeatIds.map((id) => seatById.get(id)).filter((s): s is SeatMapItemDto => Boolean(s)),
    [draftSeatIds, seatById],
  );

  const handleToggleSeat = (seat: SeatMapItemDto) => {
    setSuggestions([]);
    setDraftSeatIds((prev) => {
      if (prev.includes(seat.seatId)) {
        setLimitNotice(null);
        return prev.filter((id) => id !== seat.seatId);
      }
      const cap = Math.min(targetQuantity, maxLimit);
      if (prev.length >= cap) {
        setLimitNotice(
          prev.length >= maxLimit
            ? `Event ticket limit reached: max ${maxLimit} tickets per order.`
            : `Quantity set to ${targetQuantity}. Increase "How many seats?" above or deselect a seat.`,
        );
        return prev;
      }
      setLimitNotice(null);
      return [...prev, seat.seatId];
    });
  };

  const holdMutation = useMutation({
    mutationFn: (gaOverride?: { sectionId: string; quantity: number }) => {
      const idempotencyKey = crypto.randomUUID();
      if (gaOverride) {
        return seatmapApi.acquireHold(showtimeId, idempotencyKey, {
          mode: 'GENERAL_ADMISSION',
          sectionId: gaOverride.sectionId,
          quantity: gaOverride.quantity,
        });
      }
      if (mode === 'MANUAL') {
        return seatmapApi.acquireHold(showtimeId, idempotencyKey, {
          mode: 'MANUAL',
          seatIds: draftSeatIds,
        });
      }
      if (mode === 'BEST_AVAILABLE') {
        return seatmapApi.acquireHold(showtimeId, idempotencyKey, {
          mode: 'BEST_AVAILABLE',
          quantity: targetQuantity,
          tierType: bestTier || null,
          accessibleOnly,
          allowSplit,
        });
      }
      return seatmapApi.acquireHold(showtimeId, idempotencyKey, {
        mode: 'GENERAL_ADMISSION',
        sectionId: gaSectionId,
        quantity: gaQty,
      });
    },
    onSuccess: (hold) => {
      setActiveHold(hold);
      setSuggestions([]);
      setDraftSeatIds([]);
      setLimitNotice(null);
      try {
        sessionStorage.setItem(holdStorageKey(showtimeId), hold.holdToken);
      } catch {
        // ignore storage errors
      }
      if (hold.splitWarning) {
        pushToast({
          variant: 'info',
          title: 'Split seats held',
          description: 'Contiguous seats were full, so best nearby pairs were reserved.',
        });
      } else {
        pushToast({
          variant: 'success',
          title: 'Seats locked for 10 minutes!',
        });
      }
      void queryClient.invalidateQueries({ queryKey: ['seat-map', showtimeId] });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 403) {
        const problem = err.problem as { errorCode?: string };
        if (problem.errorCode === 'QUEUE_ADMISSION_REQUIRED') {
          navigate(`/showtimes/${showtimeId}/queue`, { replace: true });
          return;
        }
      }
      if (err instanceof ApiError && err.status === 409) {
        const problem = err.problem as {
          unavailableSeatIds?: string[];
          suggestedAlternatives?: SuggestedAlternativeDto[];
        };
        const unavailable = new Set(problem.unavailableSeatIds ?? []);
        if (unavailable.size > 0) {
          setDraftSeatIds((prev) => prev.filter((id) => !unavailable.has(id)));
        }
        setSuggestions(problem.suggestedAlternatives ?? []);
        pushToast({
          variant: 'error',
          title: 'Seats just taken',
          description: err.message,
        });
        void seatMapQuery.refetch();
        return;
      }
      pushToast({
        variant: 'error',
        title: 'Could not hold seats',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const applyPromoMutation = useMutation({
    mutationFn: ({ holdToken, promoCode }: { holdToken: string; promoCode: string }) =>
      demandApi.applyHoldPromo(holdToken, promoCode),
    onSuccess: (updated) => {
      setPromoError(null);
      setActiveHold(updated);
      pushToast({
        variant: 'success',
        title: `Promo ${updated.priceQuote?.promoCode ?? ''} applied!`,
      });
    },
    onError: (err) => {
      setPromoError(err instanceof ApiError ? err.message : 'Invalid promo code.');
    },
  });

  const removePromoMutation = useMutation({
    mutationFn: (holdToken: string) => demandApi.removeHoldPromo(holdToken),
    onSuccess: (updated) => {
      setPromoError(null);
      setActiveHold(updated);
      pushToast({ variant: 'info', title: 'Promo code removed' });
    },
  });

  const releaseMutation = useMutation({
    mutationFn: (token: string) => seatmapApi.releaseHold(token),
    onSuccess: () => {
      try {
        sessionStorage.removeItem(holdStorageKey(showtimeId));
      } catch {
        // ignore storage errors
      }
      setActiveHold(null);
      pushToast({ variant: 'info', title: 'Seat hold released back to general sale' });
      void queryClient.invalidateQueries({ queryKey: ['seat-map', showtimeId] });
    },
  });

  const handleExpired = useCallback(() => {
    try {
      sessionStorage.removeItem(holdStorageKey(showtimeId));
    } catch {
      // ignore storage errors
    }
    setActiveHold(null);
    setExpiredModalOpen(true);
    void queryClient.invalidateQueries({ queryKey: ['seat-map', showtimeId] });
  }, [queryClient, showtimeId]);

  const handleSubmitHold = () => {
    if (!user) {
      openAuthModal('login', 'Sign in to hold your selected seats');
      return;
    }
    holdMutation.mutate();
  };

  if (seatMapQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8">
        <Skeleton className="h-24 w-full rounded-card" />
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-[520px] rounded-card" />
          <Skeleton className="h-[420px] rounded-card" />
        </div>
      </div>
    );
  }

  if (seatMapQuery.isError || !data) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <ErrorState
          title="Could not load showtime seat map"
          description="Verify the showtime exists and the ShowPass backend is reachable."
          onRetry={() => seatMapQuery.refetch()}
        />
      </div>
    );
  }

  const priceTiers = Array.from(new Set(data.sections.map((s) => s.basePriceMinorUnits))).sort(
    (a, b) => a - b,
  );

  return (
    <div className="mx-auto max-w-[1280px] space-y-5 px-4 py-6 pb-24">
      {/* Header Strip */}
      <header className="space-y-4 rounded-card border bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <Link
              to={`/events/${data.showtime.eventSlug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Event
            </Link>
            <h1 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
              {data.showtime.eventTitle}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {data.showtime.venueName}, {data.showtime.cityName} •{' '}
              {formatShowDate(data.showtime.startTime, data.showtime.timezone)} at{' '}
              {formatShowTime(data.showtime.startTime, data.showtime.timezone)}
            </p>
          </div>

          {/* Live Connection Badge + Quantity Stepper */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={connectionStatus === 'live' ? 'success' : 'warning'}>
              {connectionStatus === 'live' ? (
                <Radio className="h-3 w-3" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3 w-3" aria-hidden="true" />
              )}
              {connectionStatus === 'live'
                ? 'Live Sync'
                : connectionStatus === 'polling'
                  ? 'Polling 5s'
                  : 'Connecting'}
            </Badge>

            <div className="bg-surface-muted/50 flex items-center gap-2 rounded-lg border px-3 py-1.5">
              <label htmlFor="seat-count-select" className="text-xs font-semibold">
                How many seats?
              </label>
              <div className="flex items-center gap-1">
                {Array.from({ length: maxLimit }, (_, idx) => idx + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={targetQuantity === n}
                    onClick={() => {
                      setTargetQuantity(n);
                      setLimitNotice(
                        n === maxLimit
                          ? `Max ${maxLimit} tickets permitted per order for this event.`
                          : null,
                      );
                      if (draftSeatIds.length > n) {
                        setDraftSeatIds((prev) => prev.slice(0, n));
                      }
                    }}
                    className={`h-7 w-7 rounded-md text-xs font-bold transition-colors ${
                      targetQuantity === n
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-surface text-foreground hover:bg-surface-muted'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sibling Showtime Switcher Pills */}
        {data.showtime.siblingShowtimes && data.showtime.siblingShowtimes.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 border-t pt-3">
            <span className="text-xs font-semibold text-muted-foreground">Switch showtime:</span>
            {data.showtime.siblingShowtimes.map((slot) => {
              const current = slot.id === data.showtime.showtimeId;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={current || slot.availability === 'SOLD_OUT'}
                  onClick={() => navigate(`/showtimes/${slot.id}/seats`)}
                  className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                    current
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'hover:border-primary/50 bg-surface text-foreground'
                  }`}
                >
                  {formatShowDate(slot.startTime, data.showtime.timezone)} •{' '}
                  {formatShowTime(slot.startTime, data.showtime.timezone)}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Active Hold Countdown Banner */}
      {activeHold && (
        <HoldCountdownBanner
          holdToken={activeHold.holdToken}
          expiresAt={activeHold.expiresAt}
          subtotalMinorUnits={activeHold.subtotalMinorUnits}
          seatSummary={summarizeHoldItems(activeHold)}
          isReleasing={releaseMutation.isPending}
          onRelease={() => releaseMutation.mutate(activeHold.holdToken)}
          onExpired={handleExpired}
        />
      )}

      {/* Quick Canvas Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip
          label="Accessible Seats Only"
          active={accessibleOnly}
          onClick={() => setAccessibleOnly((v) => !v)}
        />
        {priceTiers.map((price) => (
          <FilterChip
            key={price}
            label={`Up to ${formatInr(price)}`}
            active={maxPriceFilter === price}
            onClick={() => setMaxPriceFilter((prev) => (prev === price ? undefined : price))}
            onRemove={maxPriceFilter === price ? () => setMaxPriceFilter(undefined) : undefined}
          />
        ))}
      </div>

      {/* Main Split Workspace: Category-Specific Seat/Stand/Pass Picker + Selection Tray */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {data.showtime.eventCategory === 'SPORTS' ? (
          <SportsStadiumView
            sections={data.sections}
            seats={data.seats}
            selectedStandId={selectedStandId}
            onSelectStand={setSelectedStandId}
            selectedSeatIds={draftSet}
            accessibleOnly={accessibleOnly}
            maxPriceFilter={maxPriceFilter}
            onToggleSeat={handleToggleSeat}
            gaQty={gaQty}
            maxOrderQty={maxLimit}
            onChangeGaQty={setGaQty}
            onHoldGaStand={(sectionId, qty) => {
              if (!user) {
                openAuthModal('login', 'Sign in to hold stadium passes');
                return;
              }
              setGaSectionId(sectionId);
              setGaQty(qty);
              holdMutation.mutate({ sectionId, quantity: qty });
            }}
            isHolding={holdMutation.isPending}
          />
        ) : data.showtime.eventCategory === 'WORKSHOPS' ? (
          <WorkshopPassPicker
            eventTitle={data.showtime.eventTitle}
            sections={data.sections}
            selectedSectionId={gaSectionId}
            onSelectSection={setGaSectionId}
            quantity={gaQty}
            maxOrderQty={maxLimit}
            onChangeQuantity={setGaQty}
            onHoldPass={(sectionId, qty) => {
              if (!user) {
                openAuthModal('login', 'Sign in to reserve workshop passes');
                return;
              }
              setGaSectionId(sectionId);
              setGaQty(qty);
              holdMutation.mutate({ sectionId, quantity: qty });
            }}
            isHolding={holdMutation.isPending}
          />
        ) : (
          <SeatCanvasSvg
            sections={data.sections}
            seats={data.seats}
            selectedSeatIds={draftSet}
            accessibleOnly={accessibleOnly}
            maxPriceFilter={maxPriceFilter}
            onToggleSeat={handleToggleSeat}
            category={data.showtime.eventCategory}
          />
        )}

        <SeatTraySidebar
          mode={mode}
          onModeChange={setMode}
          targetQuantity={targetQuantity}
          maxLimit={maxLimit}
          limitMessage={limitNotice}
          sections={data.sections}
          selectedSeats={selectedSeats}
          onRemoveSeat={(seatId) => setDraftSeatIds((prev) => prev.filter((id) => id !== seatId))}
          bestTier={bestTier}
          onBestTierChange={setBestTier}
          accessibleOnly={accessibleOnly}
          onAccessibleChange={setAccessibleOnly}
          allowSplit={allowSplit}
          onAllowSplitChange={setAllowSplit}
          gaSectionId={gaSectionId}
          onGaSectionChange={setGaSectionId}
          gaQty={gaQty}
          onGaQtyChange={setGaQty}
          suggestions={suggestions}
          onPickSuggestion={(seatId) => {
            const seat = seatById.get(seatId);
            if (seat) {
              setMode('MANUAL');
              handleToggleSeat(seat);
            }
          }}
          isHolding={holdMutation.isPending}
          onSubmitHold={handleSubmitHold}
          priceQuote={activeHold?.priceQuote ?? quoteQuery.data ?? null}
          quoteLoading={quoteQuery.isFetching}
          hasActiveHold={Boolean(activeHold)}
          promoBusy={applyPromoMutation.isPending || removePromoMutation.isPending}
          promoError={promoError}
          onApplyPromo={(code) => {
            if (activeHold) {
              applyPromoMutation.mutate({ holdToken: activeHold.holdToken, promoCode: code });
            }
          }}
          onRemovePromo={() => {
            if (activeHold) {
              removePromoMutation.mutate(activeHold.holdToken);
            }
          }}
        />
      </div>

      {/* Sticky Bottom Summary Bar */}
      {(selectedSeats.length > 0 || activeHold) && (
        <div className="bg-surface/95 fixed inset-x-0 bottom-14 z-30 border-t px-4 py-3 shadow-elevated backdrop-blur-md md:bottom-0">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
            {activeHold ? (
              <>
                <div>
                  <p className="font-display text-sm font-bold text-foreground">
                    Active Hold: {summarizeHoldItems(activeHold)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Subtotal {formatInr(activeHold.subtotalMinorUnits)} • Ready for Phase 3/4
                    pricing & checkout
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => releaseMutation.mutate(activeHold.holdToken)}
                  >
                    Release
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => navigate(`/checkout/${activeHold.holdToken}`)}
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    Proceed to Checkout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="font-display text-sm font-bold text-foreground">
                    {selectedSeats.map((s) => `${s.rowLabel}-${s.seatNumber}`).join(', ')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedSeats.length} seat(s) selected •{' '}
                    {formatInr(selectedSeats.reduce((sum, s) => sum + s.priceMinorUnits, 0))}
                  </p>
                </div>
                <Button type="button" isLoading={holdMutation.isPending} onClick={handleSubmitHold}>
                  Hold Seats & Continue
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      <ExpiredHoldModal
        open={expiredModalOpen}
        eventSlug={data.showtime.eventSlug}
        onRestartSelection={() => {
          setExpiredModalOpen(false);
          void seatMapQuery.refetch();
        }}
      />
    </div>
  );
}
