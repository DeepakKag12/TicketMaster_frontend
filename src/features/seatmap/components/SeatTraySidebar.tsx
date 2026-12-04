import { Minus, Plus, Sparkles, Ticket, Trash2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { PriceQuoteResponse } from '@/features/demand/api/demand-api';
import { PricingBreakdownPanel } from '@/features/demand/components/PricingBreakdownPanel';
import { formatInr } from '@/lib/utils';
import type {
  SeatMapItemDto,
  SeatMapSectionDto,
  SeatSelectionMode,
  SuggestedAlternativeDto,
} from '../api/seatmap-api';

interface SeatTraySidebarProps {
  mode: SeatSelectionMode;
  onModeChange: (mode: SeatSelectionMode) => void;
  targetQuantity: number;
  maxLimit: number;
  limitMessage: string | null;
  sections: SeatMapSectionDto[];
  selectedSeats: SeatMapItemDto[];
  onRemoveSeat: (seatId: string) => void;
  bestTier: string;
  onBestTierChange: (tier: string) => void;
  accessibleOnly: boolean;
  onAccessibleChange: (val: boolean) => void;
  allowSplit: boolean;
  onAllowSplitChange: (val: boolean) => void;
  gaSectionId: string;
  onGaSectionChange: (id: string) => void;
  gaQty: number;
  onGaQtyChange: (qty: number) => void;
  suggestions: SuggestedAlternativeDto[];
  onPickSuggestion: (seatId: string) => void;
  isHolding: boolean;
  onSubmitHold: () => void;
  priceQuote?: PriceQuoteResponse | null;
  quoteLoading?: boolean;
  hasActiveHold?: boolean;
  promoBusy?: boolean;
  promoError?: string | null;
  onApplyPromo?: (code: string) => void;
  onRemovePromo?: () => void;
}

/**
 * Right-hand selection tray supporting Manual Map, Best Available, and General Admission modes.
 */
export function SeatTraySidebar({
  mode,
  onModeChange,
  targetQuantity,
  maxLimit,
  limitMessage,
  sections,
  selectedSeats,
  onRemoveSeat,
  bestTier,
  onBestTierChange,
  accessibleOnly,
  onAccessibleChange,
  allowSplit,
  onAllowSplitChange,
  gaSectionId,
  onGaSectionChange,
  gaQty,
  onGaQtyChange,
  suggestions,
  onPickSuggestion,
  isHolding,
  onSubmitHold,
  priceQuote = null,
  quoteLoading = false,
  hasActiveHold = false,
  promoBusy = false,
  promoError = null,
  onApplyPromo,
  onRemovePromo,
}: SeatTraySidebarProps) {
  const gaSections = sections.filter((s) => s.kind === 'GENERAL_ADMISSION');
  const reservedTiers = Array.from(
    new Set(sections.filter((s) => s.kind === 'RESERVED').map((s) => s.tierType)),
  );
  const selectedGa = gaSections.find((s) => s.id === gaSectionId) ?? gaSections[0];
  const sectionMap = new Map(sections.map((s) => [s.id, s]));

  const subtotal =
    mode === 'MANUAL'
      ? selectedSeats.reduce((sum, s) => sum + s.priceMinorUnits, 0)
      : mode === 'GENERAL_ADMISSION' && selectedGa
        ? selectedGa.basePriceMinorUnits * gaQty
        : 0;

  const canHold =
    mode === 'MANUAL'
      ? selectedSeats.length > 0
      : mode === 'BEST_AVAILABLE'
        ? targetQuantity >= 1 && reservedTiers.length > 0
        : Boolean(selectedGa && (selectedGa.gaRemaining ?? 0) >= gaQty && gaQty >= 1);

  return (
    <aside className="space-y-4 rounded-card border bg-surface p-5 shadow-card lg:sticky lg:top-24">
      <Tabs value={mode} onValueChange={(v) => onModeChange(v as SeatSelectionMode)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="MANUAL">Seat Map</TabsTrigger>
          <TabsTrigger value="BEST_AVAILABLE">Best Seats</TabsTrigger>
          <TabsTrigger value="GENERAL_ADMISSION" disabled={gaSections.length === 0}>
            GA Zones
          </TabsTrigger>
        </TabsList>

        {limitMessage && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-900 dark:text-amber-200"
          >
            {limitMessage}
          </div>
        )}

        {/* MANUAL MODE */}
        <TabsContent value="MANUAL" className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-foreground">
              Selected ({selectedSeats.length}/{targetQuantity})
            </span>
            <span className="text-muted-foreground">Max {maxLimit} per order</span>
          </div>

          {selectedSeats.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
              Tap available seats on the SVG map to add them to your hold tray.
            </div>
          ) : (
            <ul className="max-h-60 space-y-2 overflow-y-auto">
              {selectedSeats.map((s) => (
                <li
                  key={s.seatId}
                  className="bg-surface-muted/40 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {sectionMap.get(s.sectionId)?.name ?? 'Seat'} — Row {s.rowLabel}, Seat{' '}
                      {s.seatNumber}
                    </p>
                    <p className="text-muted-foreground">{formatInr(s.priceMinorUnits)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove Row ${s.rowLabel} Seat ${s.seatNumber}`}
                    onClick={() => onRemoveSeat(s.seatId)}
                    className="rounded p-1 text-muted-foreground hover:bg-surface-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        {/* BEST AVAILABLE MODE */}
        <TabsContent value="BEST_AVAILABLE" className="space-y-4">
          <div className="bg-primary/5 rounded-lg border p-3 text-xs text-foreground">
            <p className="flex items-center gap-1.5 font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Automatic Best Contiguous Seats
            </p>
            <p className="mt-1 text-muted-foreground">
              Finds {targetQuantity} adjacent seat(s) closest to center-front stage using{' '}
              <code>FOR UPDATE SKIP LOCKED</code>.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="best-tier" className="block text-xs font-semibold">
              Preferred Price Tier
            </label>
            <Select
              id="best-tier"
              value={bestTier}
              onChange={(e) => onBestTierChange(e.target.value)}
            >
              <option value="">Any Best Available Tier</option>
              {reservedTiers.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => onAccessibleChange(e.target.checked)}
              className="h-4 w-4 rounded border"
            />
            Wheelchair accessible seats only
          </label>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={allowSplit}
              onChange={(e) => onAllowSplitChange(e.target.checked)}
              className="h-4 w-4 rounded border"
            />
            Allow split seats if contiguous rows are full
          </label>
        </TabsContent>

        {/* GENERAL ADMISSION MODE */}
        <TabsContent value="GENERAL_ADMISSION" className="space-y-4">
          {gaSections.map((sec) => {
            const active = selectedGa?.id === sec.id;
            const remaining = sec.gaRemaining ?? 0;
            return (
              <div
                key={sec.id}
                onClick={() => onGaSectionChange(sec.id)}
                className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
                  active ? 'bg-primary/10 border-primary' : 'hover:bg-surface-muted/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold">{sec.name}</p>
                  <Badge variant={remaining > 0 ? 'success' : 'danger'}>
                    {remaining > 0 ? `${remaining} left` : 'Sold Out'}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Standing Zone • {formatInr(sec.basePriceMinorUnits)} per ticket
                </p>

                {active && remaining > 0 && (
                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <span className="text-xs font-semibold">Passes</span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Decrease GA passes"
                        disabled={gaQty <= 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          onGaQtyChange(Math.max(1, gaQty - 1));
                        }}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">
                        {gaQty}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Increase GA passes"
                        disabled={gaQty >= Math.min(maxLimit, remaining)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onGaQtyChange(Math.min(maxLimit, remaining, gaQty + 1));
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </TabsContent>
      </Tabs>

      {/* Nearby Conflict Suggestions (shown after 409 SEAT_TAKEN) */}
      {suggestions.length > 0 && (
        <div className="border-primary/30 bg-primary/5 space-y-2 rounded-lg border p-3">
          <p className="text-xs font-bold text-foreground">Suggested Nearby Available Seats</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((alt) => (
              <button
                key={alt.seatId}
                type="button"
                onClick={() => onPickSuggestion(alt.seatId)}
                className="rounded-md border bg-surface px-2.5 py-1 text-[11px] font-semibold hover:border-primary hover:text-primary"
              >
                Row {alt.rowLabel}-{alt.seatNumber} ({formatInr(alt.priceMinorUnits)})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Summary & Primary CTA */}
      <div className="space-y-3 border-t pt-4">
        <PricingBreakdownPanel
          quote={priceQuote}
          loading={quoteLoading}
          canApplyPromo={hasActiveHold}
          promoBusy={promoBusy}
          promoError={promoError}
          onApplyPromo={onApplyPromo}
          onRemovePromo={onRemovePromo}
        />
        {!priceQuote && subtotal > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Estimated Subtotal</span>
            <span className="font-display text-lg font-extrabold text-foreground">
              {formatInr(subtotal)}
            </span>
          </div>
        )}
        <Button
          type="button"
          size="lg"
          disabled={!canHold}
          isLoading={isHolding}
          onClick={onSubmitHold}
          className="w-full"
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          Hold Seats & Continue
        </Button>
      </div>
    </aside>
  );
}
