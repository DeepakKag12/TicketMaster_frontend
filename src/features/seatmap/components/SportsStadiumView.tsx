import { ArrowLeft, CheckCircle2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatInr } from '@/lib/utils';
import type { SeatMapItemDto, SeatMapSectionDto } from '../api/seatmap-api';
import { SeatCanvasSvg } from './SeatCanvasSvg';

interface SportsStadiumViewProps {
  sections: SeatMapSectionDto[];
  seats: SeatMapItemDto[];
  selectedStandId: string | null;
  onSelectStand: (sectionId: string | null) => void;
  selectedSeatIds: Set<string>;
  accessibleOnly: boolean;
  maxPriceFilter?: number;
  onToggleSeat: (seat: SeatMapItemDto) => void;
  gaQty: number;
  maxOrderQty: number;
  onChangeGaQty: (qty: number) => void;
  onHoldGaStand: (sectionId: string, qty: number) => void;
  isHolding: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcWedge(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
) {
  const p1 = polarToCartesian(cx, cy, outerR, startAngle);
  const p2 = polarToCartesian(cx, cy, outerR, endAngle);
  const p3 = polarToCartesian(cx, cy, innerR, endAngle);
  const p4 = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

export function SportsStadiumView({
  sections,
  seats,
  selectedStandId,
  onSelectStand,
  selectedSeatIds,
  accessibleOnly,
  maxPriceFilter,
  onToggleSeat,
  gaQty,
  maxOrderQty,
  onChangeGaQty,
  onHoldGaStand,
  isHolding,
}: SportsStadiumViewProps) {
  const activeStand = sections.find((s) => s.id === selectedStandId) ?? null;

  if (activeStand) {
    const standSeats = seats.filter((s) => s.sectionId === activeStand.id);
    const remaining =
      activeStand.kind === 'GENERAL_ADMISSION'
        ? (activeStand.gaRemaining ?? 0)
        : activeStand.availableCount;

    return (
      <div className="space-y-4" data-testid="stadium-stand-detail">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectStand(null)}
              data-testid="back-to-stadium-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              All Stadium Stands
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeStand.colorHex || '#e23758' }}
                />
                <h2 className="font-display text-base font-bold">{activeStand.name}</h2>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatInr(activeStand.basePriceMinorUnits)} • {remaining} available
              </p>
            </div>
          </div>
        </div>

        {activeStand.kind === 'GENERAL_ADMISSION' ? (
          <div className="rounded-2xl border bg-surface p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold">{activeStand.name} — Stand Pass</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Unreserved fan zone inside {activeStand.name}. First-come seating within the bay.
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <Users className="h-4 w-4" />
                  {remaining} passes remaining
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border bg-background">
                  <button
                    type="button"
                    onClick={() => onChangeGaQty(Math.max(1, gaQty - 1))}
                    className="px-3 py-2 text-sm font-bold hover:bg-surface-muted"
                    aria-label="Decrease stand passes"
                  >
                    −
                  </button>
                  <span className="px-4 text-sm font-bold tabular-nums">{gaQty}</span>
                  <button
                    type="button"
                    onClick={() => onChangeGaQty(Math.min(maxOrderQty, gaQty + 1))}
                    className="px-3 py-2 text-sm font-bold hover:bg-surface-muted"
                    aria-label="Increase stand passes"
                  >
                    +
                  </button>
                </div>
                <Button
                  type="button"
                  disabled={remaining < gaQty || isHolding}
                  onClick={() => onHoldGaStand(activeStand.id, gaQty)}
                >
                  Hold {gaQty} {gaQty === 1 ? 'Pass' : 'Passes'} (
                  {formatInr(activeStand.basePriceMinorUnits * gaQty)})
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <SeatCanvasSvg
            sections={[activeStand]}
            seats={standSeats}
            selectedSeatIds={selectedSeatIds}
            accessibleOnly={accessibleOnly}
            maxPriceFilter={maxPriceFilter}
            onToggleSeat={onToggleSeat}
            category="SPORTS"
          />
        )}
      </div>
    );
  }

  // Stadium Bowl Overview (BookMyShow IPL / Cricket Stadium Stand Picker)
  const count = Math.max(1, sections.length);
  const stepAngle = 360 / count;

  return (
    <div
      className="space-y-4 rounded-2xl border bg-surface p-4 shadow-sm sm:p-6"
      data-testid="sports-stadium-bowl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold">Select a Stadium Stand</h2>
          <p className="text-xs text-muted-foreground">
            Click any stand wedge around the ground to pick seats or stand passes.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Live Stand Availability
        </span>
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[1fr_280px]">
        <div className="flex justify-center">
          <svg
            viewBox="0 0 460 460"
            className="h-auto w-full max-w-[440px] select-none"
            role="img"
            aria-label="Interactive cricket stadium stand bowl"
          >
            {/* Outer stadium concrete rim */}
            <circle
              cx="230"
              cy="230"
              r="214"
              className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              strokeWidth="2"
            />

            {/* Stand Wedges */}
            {sections.map((sec, i) => {
              const startA = i * stepAngle + 3;
              const endA = (i + 1) * stepAngle - 3;
              const midA = (startA + endA) / 2;
              const labelPos = polarToCartesian(230, 230, 166, midA);
              const remaining =
                sec.kind === 'GENERAL_ADMISSION' ? (sec.gaRemaining ?? 0) : sec.availableCount;
              const soldOut = remaining <= 0;

              return (
                <g
                  key={sec.id}
                  onClick={() => !soldOut && onSelectStand(sec.id)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !soldOut) {
                      e.preventDefault();
                      onSelectStand(sec.id);
                    }
                  }}
                  role="button"
                  tabIndex={soldOut ? -1 : 0}
                  aria-label={`${sec.name}, ${formatInr(sec.basePriceMinorUnits)}, ${remaining} available`}
                  className={soldOut ? 'cursor-not-allowed opacity-40' : 'group cursor-pointer'}
                >
                  <path
                    d={describeArcWedge(230, 230, 124, 206, startA, endA)}
                    fill={sec.colorHex || '#e23758'}
                    fillOpacity={soldOut ? 0.25 : 0.85}
                    stroke="#ffffff"
                    strokeWidth="2"
                    className="group-hover:fill-opacity-100 transition-opacity"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y - 4}
                    textAnchor="middle"
                    className="pointer-events-none fill-white text-[10px] font-bold"
                  >
                    {sec.name.length > 14 ? `${sec.name.slice(0, 13)}…` : sec.name}
                  </text>
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 10}
                    textAnchor="middle"
                    className="pointer-events-none fill-white/90 text-[9px] font-semibold tabular-nums"
                  >
                    {formatInr(sec.basePriceMinorUnits)}
                  </text>
                </g>
              );
            })}

            {/* Green Cricket Outfield */}
            <circle cx="230" cy="230" r="112" fill="#15803d" />
            <circle
              cx="230"
              cy="230"
              r="98"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.6"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            {/* 30-yard inner fielding circle */}
            <circle
              cx="230"
              cy="230"
              r="54"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            {/* 22-yard Central Pitch */}
            <rect
              x="217"
              y="194"
              width="26"
              height="72"
              rx="3"
              fill="#e7d3ad"
              stroke="#c7ad7f"
              strokeWidth="1"
            />
            <line x1="217" y1="204" x2="243" y2="204" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="217" y1="256" x2="243" y2="256" stroke="#ffffff" strokeWidth="1.2" />
            <text
              x="230"
              y="233"
              textAnchor="middle"
              className="pointer-events-none fill-stone-700 text-[8px] font-bold uppercase tracking-wider"
            >
              PITCH
            </text>
          </svg>
        </div>

        {/* Stand Quick-Select List */}
        <div className="space-y-2.5">
          {sections.map((sec) => {
            const remaining =
              sec.kind === 'GENERAL_ADMISSION' ? (sec.gaRemaining ?? 0) : sec.availableCount;
            const soldOut = remaining <= 0;
            return (
              <button
                key={sec.id}
                type="button"
                disabled={soldOut}
                onClick={() => onSelectStand(sec.id)}
                data-testid={`stand-card-${sec.id}`}
                className="flex w-full items-center justify-between rounded-xl border bg-background p-3 text-left transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: sec.colorHex || '#e23758' }}
                  />
                  <div>
                    <div className="text-sm font-semibold">{sec.name}</div>
                    <div className="text-xs tabular-nums text-muted-foreground">
                      {remaining} seats open
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-bold tabular-nums text-primary">
                  {formatInr(sec.basePriceMinorUnits)}
                  <CheckCircle2 className="h-4 w-4 opacity-70" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
