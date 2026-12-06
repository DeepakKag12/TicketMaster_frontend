import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SportsStadiumView } from './SportsStadiumView';
import { WorkshopPassPicker } from './WorkshopPassPicker';
import type { SeatMapSectionDto } from '../api/seatmap-api';

const MOCK_SECTIONS: SeatMapSectionDto[] = [
  {
    id: 'sec-1',
    name: 'North Pavilion',
    tierType: 'VIP',
    kind: 'GENERAL_ADMISSION',
    basePriceMinorUnits: 250000,
    currency: 'INR',
    colorHex: '#e23758',
    displayOrder: 1,
    gaCapacity: 500,
    gaRemaining: 120,
    availableCount: 120,
  },
];

describe('BookMyShow Category-Specific Seat Views', () => {
  it('renders Cricket Stadium bowl and drills into selected Stand', () => {
    const onSelectStand = vi.fn();
    const { rerender } = render(
      <SportsStadiumView
        sections={MOCK_SECTIONS}
        seats={[]}
        selectedStandId={null}
        onSelectStand={onSelectStand}
        selectedSeatIds={new Set()}
        accessibleOnly={false}
        onToggleSeat={vi.fn()}
        gaQty={2}
        maxOrderQty={6}
        onChangeGaQty={vi.fn()}
        onHoldGaStand={vi.fn()}
        isHolding={false}
      />,
    );

    expect(screen.getByTestId('sports-stadium-bowl')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('stand-card-sec-1'));
    expect(onSelectStand).toHaveBeenCalledWith('sec-1');

    rerender(
      <SportsStadiumView
        sections={MOCK_SECTIONS}
        seats={[]}
        selectedStandId="sec-1"
        onSelectStand={onSelectStand}
        selectedSeatIds={new Set()}
        accessibleOnly={false}
        onToggleSeat={vi.fn()}
        gaQty={2}
        maxOrderQty={6}
        onChangeGaQty={vi.fn()}
        onHoldGaStand={vi.fn()}
        isHolding={false}
      />,
    );

    expect(screen.getByTestId('stadium-stand-detail')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('back-to-stadium-btn'));
    expect(onSelectStand).toHaveBeenCalledWith(null);
  });

  it('renders WorkshopPassPicker and triggers pass hold', () => {
    const onHoldPass = vi.fn();
    render(
      <WorkshopPassPicker
        eventTitle="Artisanal Latte Art Studio"
        sections={MOCK_SECTIONS}
        selectedSectionId="sec-1"
        onSelectSection={vi.fn()}
        quantity={2}
        maxOrderQty={6}
        onChangeQuantity={vi.fn()}
        onHoldPass={onHoldPass}
        isHolding={false}
      />,
    );

    expect(screen.getByTestId('workshop-pass-picker')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('workshop-hold-btn'));
    expect(onHoldPass).toHaveBeenCalledWith('sec-1', 2);
  });
});
