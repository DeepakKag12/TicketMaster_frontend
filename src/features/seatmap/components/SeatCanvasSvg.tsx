import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type TouchEvent,
} from 'react';
import { Accessibility, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatInr } from '@/lib/utils';
import type { SeatMapItemDto, SeatMapSectionDto } from '../api/seatmap-api';

interface SeatCanvasSvgProps {
  sections: SeatMapSectionDto[];
  seats: SeatMapItemDto[];
  selectedSeatIds: Set<string>;
  accessibleOnly: boolean;
  maxPriceFilter?: number;
  onToggleSeat: (seat: SeatMapItemDto) => void;
  category?: 'CONCERTS' | 'SPORTS' | 'COMEDY' | 'THEATRE' | 'MOVIES' | 'WORKSHOPS';
}

const CELL_W = 28;
const CELL_H = 28;
const SEAT_R = 9;
const SECTION_PAD_X = 48;
const STAGE_HEIGHT = 74;
const SECTION_HEADER_H = 32;
const SECTION_GAP = 34;

export function SeatCanvasSvg({
  sections,
  seats,
  selectedSeatIds,
  accessibleOnly,
  maxPriceFilter,
  onToggleSeat,
  category,
}: SeatCanvasSvgProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [focusedSectionId, setFocusedSectionId] = useState<string | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SeatMapItemDto | null>(null);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });
  const pinchDistRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const reservedSections = useMemo(() => sections.filter((s) => s.kind === 'RESERVED'), [sections]);

  const layout = useMemo(() => {
    const seatsBySection = new Map<string, SeatMapItemDto[]>();
    for (const s of seats) {
      const arr = seatsBySection.get(s.sectionId) ?? [];
      arr.push(s);
      seatsBySection.set(s.sectionId, arr);
    }

    let globalMinX = Infinity;
    let globalMaxX = -Infinity;
    for (const s of seats) {
      if (s.gridX < globalMinX) globalMinX = s.gridX;
      if (s.gridX > globalMaxX) globalMaxX = s.gridX;
    }
    if (!Number.isFinite(globalMinX)) {
      globalMinX = 1;
      globalMaxX = 16;
    }

    const colSpan = Math.max(12, globalMaxX - globalMinX + 1);
    const canvasWidth = Math.max(660, colSpan * CELL_W + SECTION_PAD_X * 2 + 40);

    let yCursor = STAGE_HEIGHT + 24;
    const sectionBoxes: Array<{
      section: SeatMapSectionDto;
      x: number;
      y: number;
      width: number;
      height: number;
      rows: Array<{ label: string; y: number }>;
      positionedSeats: Array<{ seat: SeatMapItemDto; cx: number; cy: number }>;
    }> = [];

    for (const sec of reservedSections) {
      const secSeats = seatsBySection.get(sec.id) ?? [];
      if (secSeats.length === 0) continue;

      let minY = Infinity;
      let maxY = -Infinity;
      const rowLabelsByY = new Map<number, string>();
      for (const s of secSeats) {
        if (s.gridY < minY) minY = s.gridY;
        if (s.gridY > maxY) maxY = s.gridY;
        rowLabelsByY.set(s.gridY, s.rowLabel);
      }

      const rowCount = Math.max(1, maxY - minY + 1);
      const boxY = yCursor;
      const boxHeight = SECTION_HEADER_H + rowCount * CELL_H + 18;
      const boxX = 20;
      const boxWidth = canvasWidth - 40;

      const positionedSeats = secSeats.map((s) => {
        const cx =
          boxX +
          SECTION_PAD_X +
          (s.gridX - globalMinX) * CELL_W +
          (canvasWidth - 40 - SECTION_PAD_X * 2 - colSpan * CELL_W) / 2 +
          CELL_W / 2;
        const cy = boxY + SECTION_HEADER_H + (s.gridY - minY) * CELL_H + CELL_H / 2;
        return { seat: s, cx, cy };
      });

      const rows = Array.from(rowLabelsByY.entries())
        .sort(([a], [b]) => a - b)
        .map(([gy, label]) => ({
          label,
          y: boxY + SECTION_HEADER_H + (gy - minY) * CELL_H + CELL_H / 2 + 4,
        }));

      sectionBoxes.push({
        section: sec,
        x: boxX,
        y: boxY,
        width: boxWidth,
        height: boxHeight,
        rows,
        positionedSeats,
      });

      yCursor += boxHeight + SECTION_GAP;
    }

    return {
      canvasWidth,
      canvasHeight: Math.max(380, yCursor + 20),
      sectionBoxes,
    };
  }, [reservedSections, seats]);

  const isLargeVenue = seats.length > 1200;
  const showIndividualSeats = !isLargeVenue || zoom >= 1.25 || focusedSectionId !== null;

  const sectionNameById = useMemo(() => new Map(sections.map((s) => [s.id, s.name])), [sections]);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setFocusedSectionId(null);
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => Math.min(2.6, Math.max(0.7, Number((prev + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-seat-interactive="true"]')) {
      return;
    }
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
      setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleTouchStart = (e: TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2) {
      const t0 = e.touches[0]!;
      const t1 = e.touches[1]!;
      pinchDistRef.current = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
    }
  };

  const handleTouchMove = (e: TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2 && pinchDistRef.current) {
      const t0 = e.touches[0]!;
      const t1 = e.touches[1]!;
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const ratio = dist / pinchDistRef.current;
      pinchDistRef.current = dist;
      setZoom((prev) => Math.min(2.6, Math.max(0.7, Number((prev * ratio).toFixed(2)))));
    }
  };

  const handleSeatKeyDown = (
    e: KeyboardEvent<SVGGElement>,
    seat: SeatMapItemDto,
    canClick: boolean,
  ) => {
    if ((e.key === 'Enter' || e.key === ' ') && canClick) {
      e.preventDefault();
      onToggleSeat(seat);
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      return;
    }
    e.preventDefault();
    const root = svgRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<SVGGElement>('[data-seat-id]'));
    const curRect = e.currentTarget.getBoundingClientRect();
    const curCx = curRect.left + curRect.width / 2;
    const curCy = curRect.top + curRect.height / 2;

    let bestEl: SVGGElement | null = null;
    let bestScore = Infinity;

    for (const node of nodes) {
      if (node === e.currentTarget) continue;
      const r = node.getBoundingClientRect();
      const nx = r.left + r.width / 2;
      const ny = r.top + r.height / 2;
      const dx = nx - curCx;
      const dy = ny - curCy;
      const match =
        (e.key === 'ArrowRight' && dx > 4 && Math.abs(dy) < 28) ||
        (e.key === 'ArrowLeft' && dx < -4 && Math.abs(dy) < 28) ||
        (e.key === 'ArrowDown' && dy > 4) ||
        (e.key === 'ArrowUp' && dy < -4);
      if (!match) continue;
      const score = Math.hypot(dx, dy);
      if (score < bestScore) {
        bestScore = score;
        bestEl = node;
      }
    }
    bestEl?.focus();
  };

  return (
    <div className="space-y-3 rounded-card border bg-surface p-4 shadow-card">
      {/* Legend + Zoom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-sm border-2 border-primary bg-surface" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-sm bg-emerald-600" />
            Selected / Yours
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-sm bg-amber-500" />
            Held by another fan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-sm bg-slate-400/70" />
            Sold
          </span>
          <span className="inline-flex items-center gap-1">
            <Accessibility className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            Accessible
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {focusedSectionId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFocusedSectionId(null)}
            >
              All Sections
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Zoom out seat map"
            onClick={() => adjustZoom(-0.2)}
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </Button>
          <span className="min-w-[44px] text-center text-xs font-semibold tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Zoom in seat map"
            onClick={() => adjustZoom(0.2)}
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Reset seat map zoom and pan"
            onClick={resetView}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Hover / Focus Status Readout */}
      <div className="bg-surface-muted/60 flex min-h-[28px] items-center justify-between rounded-md px-3 py-1 text-xs">
        {hoveredSeat ? (
          <div className="flex flex-wrap items-center gap-2 font-medium text-foreground">
            <span>{sectionNameById.get(hoveredSeat.sectionId) ?? 'Section'}</span>
            <span>•</span>
            <span>
              Row {hoveredSeat.rowLabel}, Seat {hoveredSeat.seatNumber}
            </span>
            <span>•</span>
            <span className="font-bold">{formatInr(hoveredSeat.priceMinorUnits)}</span>
            {hoveredSeat.seatType === 'WHEELCHAIR' && (
              <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                Wheelchair Accessible
              </span>
            )}
            {hoveredSeat.status === 'LOCKED' && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                Held by another fan
              </span>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">
            {isLargeVenue && !showIndividualSeats
              ? 'Stadium view: click any section or zoom in to select individual seats.'
              : 'Hover or arrow-key any seat to inspect row, pricing, and live hold status.'}
          </span>
        )}
      </div>

      {/* Interactive SVG Canvas */}
      <div className="relative overflow-hidden rounded-lg border bg-background">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${layout.canvasWidth} ${layout.canvasHeight}`}
          role="img"
          aria-label="Interactive venue seat map"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          className="h-[460px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[540px]"
        >
          <g
            transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
            style={{ transformOrigin: 'center top' }}
          >
            {/* Category-Specific Stage / Screen Banner */}
            {category === 'MOVIES' ? (
              <text
                x={layout.canvasWidth / 2}
                y={46}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="700"
                letterSpacing="3"
              >
                HALL ENTRANCE / REAR
              </text>
            ) : (
              <>
                <path
                  d={`M ${layout.canvasWidth * 0.18} 54 Q ${layout.canvasWidth * 0.5} 14 ${layout.canvasWidth * 0.82} 54`}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {category === 'CONCERTS' && (
                  <rect
                    x={layout.canvasWidth * 0.44}
                    y={34}
                    width={layout.canvasWidth * 0.12}
                    height={26}
                    rx="6"
                    fill="var(--accent-primary)"
                    fillOpacity="0.22"
                    stroke="var(--accent-primary)"
                    strokeWidth="1.5"
                  />
                )}
                <text
                  x={layout.canvasWidth / 2}
                  y={58}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="3"
                >
                  {category === 'SPORTS'
                    ? 'GROUND / BOUNDARY THIS WAY'
                    : category === 'CONCERTS'
                      ? 'MAIN STAGE & FAN PIT'
                      : category === 'COMEDY' || category === 'THEATRE'
                        ? 'SPOTLIGHT STAGE THIS WAY'
                        : 'STAGE / SCREEN THIS WAY'}
                </text>
              </>
            )}

            {/* Sections & Seats */}
            {layout.sectionBoxes.map((box) => {
              const sec = box.section;
              const priceFilteredOut =
                typeof maxPriceFilter === 'number' && sec.basePriceMinorUnits > maxPriceFilter;
              const renderSeatsHere =
                showIndividualSeats && (!focusedSectionId || focusedSectionId === sec.id);

              return (
                <g key={sec.id} opacity={priceFilteredOut ? 0.35 : 1}>
                  <rect
                    x={box.x}
                    y={box.y}
                    width={box.width}
                    height={box.height}
                    rx={12}
                    fill="var(--bg-surface)"
                    stroke={sec.colorHex || 'var(--border-subtle)'}
                    strokeWidth={focusedSectionId === sec.id ? 2.5 : 1.2}
                    strokeOpacity={0.55}
                    onClick={() => {
                      if (isLargeVenue && !showIndividualSeats) {
                        setFocusedSectionId(sec.id);
                        setZoom(1.4);
                      }
                    }}
                    className={cn(isLargeVenue && !showIndividualSeats && 'cursor-pointer')}
                  />

                  <text
                    x={box.x + 14}
                    y={box.y + 21}
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {sec.name} • {formatInr(sec.basePriceMinorUnits)} ({sec.availableCount} left)
                  </text>

                  {!renderSeatsHere ? (
                    <g
                      role="button"
                      tabIndex={0}
                      data-seat-interactive="true"
                      aria-label={`Zoom into ${sec.name}, ${formatInr(sec.basePriceMinorUnits)}, ${sec.availableCount} seats left`}
                      onClick={() => {
                        setFocusedSectionId(sec.id);
                        setZoom(1.45);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setFocusedSectionId(sec.id);
                          setZoom(1.45);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={box.x + 18}
                        y={box.y + SECTION_HEADER_H + 8}
                        width={box.width - 36}
                        height={box.height - SECTION_HEADER_H - 22}
                        rx={8}
                        fill={sec.colorHex || '#4f46e5'}
                        fillOpacity={0.14}
                        stroke={sec.colorHex || '#4f46e5'}
                        strokeDasharray="4 3"
                      />
                      <text
                        x={box.x + box.width / 2}
                        y={box.y + box.height / 2 + 12}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="12"
                        fontWeight="600"
                      >
                        Click section to zoom in ({sec.availableCount} available)
                      </text>
                    </g>
                  ) : (
                    <>
                      {box.rows.map((r) => (
                        <text
                          key={`${sec.id}-${r.y}-${r.label}`}
                          x={box.x + 18}
                          y={r.y}
                          fill="var(--text-muted)"
                          fontSize="10"
                          fontWeight="700"
                        >
                          {r.label}
                        </text>
                      ))}

                      {box.positionedSeats.map(({ seat, cx, cy }) => {
                        const isSelected = selectedSeatIds.has(seat.seatId);
                        const isMine = seat.status === 'MINE_LOCKED';
                        const isAvail = seat.status === 'AVAILABLE';
                        const isHeldByOther = seat.status === 'LOCKED';
                        const isSold = seat.status === 'BOOKED' || seat.status === 'BLOCKED';
                        const dimmedByAccess = accessibleOnly && seat.seatType !== 'WHEELCHAIR';
                        const canSelect =
                          (isAvail || isMine) && !priceFilteredOut && !dimmedByAccess;

                        let fill = 'var(--bg-surface)';
                        let stroke = sec.colorHex || '#4f46e5';
                        let textFill = 'var(--text-primary)';

                        if (isSelected || isMine) {
                          fill = '#16a34a';
                          stroke = '#15803d';
                          textFill = '#ffffff';
                        } else if (isHeldByOther) {
                          fill = '#f59e0b';
                          stroke = '#d97706';
                          textFill = '#111827';
                        } else if (isSold) {
                          fill = '#94a3b8';
                          stroke = '#64748b';
                          textFill = '#ffffff';
                        }

                        const statusLabel = isSelected
                          ? 'Selected'
                          : isMine
                            ? 'Held by you'
                            : isHeldByOther
                              ? 'Held by another fan'
                              : isSold
                                ? 'Sold'
                                : 'Available';

                        return (
                          <g
                            key={seat.seatId}
                            role="button"
                            tabIndex={canSelect ? 0 : -1}
                            data-seat-interactive="true"
                            data-seat-id={seat.seatId}
                            aria-label={`${sec.name}, Row ${seat.rowLabel}, Seat ${seat.seatNumber}, ${formatInr(seat.priceMinorUnits)}, ${statusLabel}`}
                            aria-pressed={isSelected || isMine}
                            aria-disabled={!canSelect}
                            opacity={dimmedByAccess ? 0.25 : 1}
                            onMouseEnter={() => setHoveredSeat(seat)}
                            onFocus={() => setHoveredSeat(seat)}
                            onClick={() => {
                              if (canSelect) {
                                onToggleSeat(seat);
                              }
                            }}
                            onKeyDown={(e) => handleSeatKeyDown(e, seat, canSelect)}
                            className={cn(canSelect ? 'cursor-pointer' : 'cursor-not-allowed')}
                          >
                            <title>
                              {isHeldByOther
                                ? `Held by another fan — Row ${seat.rowLabel} Seat ${seat.seatNumber}`
                                : `Row ${seat.rowLabel} Seat ${seat.seatNumber} • ${formatInr(seat.priceMinorUnits)} (${statusLabel})`}
                            </title>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={SEAT_R}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={isSelected ? 2.2 : 1.5}
                            />
                            <text
                              x={cx}
                              y={cy + 3.2}
                              textAnchor="middle"
                              fontSize="7.5"
                              fontWeight="700"
                              fill={textFill}
                              className="pointer-events-none"
                            >
                              {seat.seatType === 'WHEELCHAIR' ? '♿' : seat.seatNumber}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  )}
                </g>
              );
            })}

            {category === 'MOVIES' && (
              <g transform={`translate(0, ${layout.canvasHeight - 44})`}>
                <path
                  d={`M ${layout.canvasWidth * 0.16} 12 Q ${layout.canvasWidth * 0.5} 34 ${layout.canvasWidth * 0.84} 12`}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text
                  x={layout.canvasWidth / 2}
                  y={36}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2.5"
                >
                  ALL EYES THIS WAY PLEASE! (SCREEN)
                </text>
              </g>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
