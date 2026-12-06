import { Award, Check, Sparkles, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatInr } from '@/lib/utils';
import type { SeatMapSectionDto } from '../api/seatmap-api';

interface WorkshopPassPickerProps {
  eventTitle: string;
  sections: SeatMapSectionDto[];
  selectedSectionId: string;
  onSelectSection: (sectionId: string) => void;
  quantity: number;
  maxOrderQty: number;
  onChangeQuantity: (qty: number) => void;
  onHoldPass: (sectionId: string, qty: number) => void;
  isHolding: boolean;
}

export function WorkshopPassPicker({
  eventTitle,
  sections,
  selectedSectionId,
  onSelectSection,
  quantity,
  maxOrderQty,
  onChangeQuantity,
  onHoldPass,
  isHolding,
}: WorkshopPassPickerProps) {
  const active = sections.find((s) => s.id === selectedSectionId) ?? sections[0];
  if (!active) return null;

  const remaining =
    active.kind === 'GENERAL_ADMISSION' ? (active.gaRemaining ?? 0) : active.availableCount;

  return (
    <div
      className="space-y-5 rounded-2xl border bg-surface p-6 shadow-sm"
      data-testid="workshop-pass-picker"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <Sparkles className="h-3.5 w-3.5" />
            Hands-On Workshop Pass
          </span>
          <h2 className="mt-2 font-display text-xl font-bold">{eventTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Open studio seating — select your pass tier and number of participants below.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Award className="h-4 w-4 text-primary" />
          Certificate &amp; starter kit included
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {sections.map((sec) => {
          const rem =
            sec.kind === 'GENERAL_ADMISSION' ? (sec.gaRemaining ?? 0) : sec.availableCount;
          const isSelected = sec.id === active.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              className={`rounded-xl border p-4 text-left transition ${
                isSelected ? 'border-primary bg-rose-50/40 dark:bg-rose-950/20' : 'bg-background'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{sec.name}</span>
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </div>
              <div className="mt-1 text-lg font-bold tabular-nums text-primary">
                {formatInr(sec.basePriceMinorUnits)}
              </div>
              <div className="mt-1 text-xs tabular-nums text-muted-foreground">
                {rem} spots remaining
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-background p-4">
        <div>
          <div className="text-sm font-semibold">Participants</div>
          <div className="text-xs text-muted-foreground">Up to {maxOrderQty} passes per order</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border bg-surface">
            <button
              type="button"
              onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
              className="px-3 py-2 text-sm font-bold hover:bg-surface-muted"
              aria-label="Decrease passes"
            >
              −
            </button>
            <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => onChangeQuantity(Math.min(maxOrderQty, quantity + 1))}
              className="px-3 py-2 text-sm font-bold hover:bg-surface-muted"
              aria-label="Increase passes"
            >
              +
            </button>
          </div>
          <Button
            type="button"
            disabled={remaining < quantity || isHolding}
            onClick={() => onHoldPass(active.id, quantity)}
            data-testid="workshop-hold-btn"
          >
            <Ticket className="h-4 w-4" />
            Hold {quantity} {quantity === 1 ? 'Pass' : 'Passes'} (
            {formatInr(active.basePriceMinorUnits * quantity)})
          </Button>
        </div>
      </div>
    </div>
  );
}
