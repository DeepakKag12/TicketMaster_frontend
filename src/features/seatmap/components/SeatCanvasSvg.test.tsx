import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SeatMapItemDto, SeatMapSectionDto } from '../api/seatmap-api';
import { SeatCanvasSvg } from './SeatCanvasSvg';

const SECTIONS: SeatMapSectionDto[] = [
  {
    id: 'sec-vip',
    name: 'Pavilion VIP',
    tierType: 'VIP',
    kind: 'RESERVED',
    basePriceMinorUnits: 499900,
    currency: 'INR',
    colorHex: '#4f46e5',
    displayOrder: 1,
    gaCapacity: null,
    gaRemaining: null,
    availableCount: 2,
  },
];

const SEATS: SeatMapItemDto[] = [
  {
    showSeatId: 'ss-1',
    seatId: 's-1',
    sectionId: 'sec-vip',
    rowLabel: 'A',
    seatNumber: '1',
    seatType: 'VIP',
    gridX: 1,
    gridY: 1,
    priceMinorUnits: 499900,
    status: 'AVAILABLE',
  },
  {
    showSeatId: 'ss-2',
    seatId: 's-2',
    sectionId: 'sec-vip',
    rowLabel: 'A',
    seatNumber: '2',
    seatType: 'WHEELCHAIR',
    gridX: 2,
    gridY: 1,
    priceMinorUnits: 499900,
    status: 'LOCKED',
  },
];

describe('SeatCanvasSvg', () => {
  it('renders available and held-by-other seats, supports zoom, and triggers seat toggle via click & keyboard', () => {
    const onToggle = vi.fn();
    render(
      <SeatCanvasSvg
        sections={SECTIONS}
        seats={SEATS}
        selectedSeatIds={new Set()}
        accessibleOnly={false}
        onToggleSeat={onToggle}
      />,
    );

    const seat1 = screen.getByRole('button', { name: /Pavilion VIP, Row A, Seat 1/i });
    expect(seat1).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(seat1);
    expect(onToggle).toHaveBeenCalledWith(SEATS[0]);

    fireEvent.keyDown(seat1, { key: 'Enter' });
    expect(onToggle).toHaveBeenCalledTimes(2);

    // Locked seat by another fan is non-selectable
    const seat2 = screen.getByRole('button', {
      name: /Pavilion VIP, Row A, Seat 2.*Held by another fan/i,
    });
    expect(seat2).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(seat2);
    expect(onToggle).toHaveBeenCalledTimes(2);

    // Zoom control updates zoom percentage
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in seat map' }));
    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('virtualizes stadium seats (>1200) behind clickable section zoom blocks until zoomed', () => {
    const hugeSeats: SeatMapItemDto[] = Array.from({ length: 1300 }, (_, i) => ({
      showSeatId: `ss-${i}`,
      seatId: `s-${i}`,
      sectionId: 'sec-vip',
      rowLabel: 'A',
      seatNumber: String((i % 20) + 1),
      seatType: 'REGULAR',
      gridX: (i % 20) + 1,
      gridY: Math.floor(i / 20) + 1,
      priceMinorUnits: 499900,
      status: 'AVAILABLE',
    }));

    render(
      <SeatCanvasSvg
        sections={SECTIONS}
        seats={hugeSeats}
        selectedSeatIds={new Set()}
        accessibleOnly={false}
        onToggleSeat={vi.fn()}
      />,
    );

    // Before zooming in, stadium overview shows section zoom button rather than 1300 DOM seat nodes
    const zoomBtn = screen.getByRole('button', { name: /Zoom into Pavilion VIP/i });
    expect(zoomBtn).toBeInTheDocument();
    fireEvent.click(zoomBtn);
    expect(screen.getByRole('button', { name: /All Sections/i })).toBeInTheDocument();
  });
});
