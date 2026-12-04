import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBanner } from './status-banner';

describe('StatusBanner', () => {
  it('renders distinct status messages for ON_SALE, SOLD_OUT, and CANCELLED', () => {
    const { rerender } = render(<StatusBanner status="ON_SALE" />);
    expect(screen.getByText('Tickets On Sale Now')).toBeInTheDocument();

    rerender(<StatusBanner status="SOLD_OUT" />);
    expect(screen.getByText('Sold Out')).toBeInTheDocument();

    rerender(<StatusBanner status="CANCELLED" />);
    expect(screen.getByText('Event Cancelled')).toBeInTheDocument();
  });

  it('renders a live countdown when OFF_SALE has a future onSaleAt timestamp', () => {
    const future = new Date(Date.now() + 90_000).toISOString();
    render(<StatusBanner status="OFF_SALE" onSaleAt={future} />);
    expect(screen.getByText('General Sale Starts Soon')).toBeInTheDocument();
    expect(screen.getByText(/Sales open in /i)).toBeInTheDocument();
  });
});
