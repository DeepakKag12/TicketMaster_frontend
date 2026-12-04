import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HoldCountdownBanner } from './HoldCountdownBanner';

describe('HoldCountdownBanner', () => {
  it('displays server-synced countdown, pulses in the final minute, and invokes release', () => {
    const onRelease = vi.fn();
    const onExpired = vi.fn();
    const expiresAt = new Date(Date.now() + 45_000).toISOString();

    render(
      <HoldCountdownBanner
        holdToken="hld_test"
        expiresAt={expiresAt}
        subtotalMinorUnits={499900}
        seatSummary="VIP (A-1)"
        isReleasing={false}
        onRelease={onRelease}
        onExpired={onExpired}
      />,
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(/Seats reserved for 00:4[45]/);
    expect(status.className).toContain('animate-pulse');

    fireEvent.click(screen.getByRole('button', { name: /Release Seats/i }));
    expect(onRelease).toHaveBeenCalledTimes(1);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('calls onExpired when expiresAt is in the past', () => {
    const onExpired = vi.fn();
    render(
      <HoldCountdownBanner
        holdToken="hld_old"
        expiresAt={new Date(Date.now() - 2000).toISOString()}
        subtotalMinorUnits={250000}
        seatSummary="VIP (A-1)"
        isReleasing={false}
        onRelease={vi.fn()}
        onExpired={onExpired}
      />,
    );
    expect(onExpired).toHaveBeenCalledTimes(1);
  });
});
