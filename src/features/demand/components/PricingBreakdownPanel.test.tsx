import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PricingBreakdownPanel } from './PricingBreakdownPanel';
import type { PriceQuoteResponse } from '../api/demand-api';

const sampleQuote: PriceQuoteResponse = {
  currency: 'INR',
  ticketCount: 2,
  baseSubtotalMinorUnits: 200000,
  dynamicAdjustmentMinorUnits: 30000,
  adjustedSubtotalMinorUnits: 230000,
  discountMinorUnits: 0,
  promoCode: null,
  promoDescription: null,
  totalFeesMinorUnits: 33500,
  taxMinorUnits: 6030,
  grandTotalMinorUnits: 269530,
  surgeApplied: true,
  surgeMultiplier: 1.15,
  lines: [
    { code: 'TICKETS', label: 'Tickets (2)', kind: 'TICKETS', amountMinorUnits: 200000 },
    {
      code: 'DEMAND_SURGE',
      label: 'High-Demand Pricing (+15%)',
      kind: 'SURGE',
      amountMinorUnits: 30000,
    },
    {
      code: 'CONVENIENCE_FEE',
      label: 'Convenience Fee (10%)',
      kind: 'FEE',
      amountMinorUnits: 23000,
    },
    { code: 'GST', label: 'GST (18% on Fees)', kind: 'TAX', amountMinorUnits: 6030 },
  ],
};

describe('PricingBreakdownPanel', () => {
  it('renders itemized fees, surge badge, and grand total', () => {
    render(<PricingBreakdownPanel quote={sampleQuote} />);
    expect(screen.getByTestId('surge-badge')).toHaveTextContent('High Demand (1.15x)');
    expect(screen.getByText('Convenience Fee (10%)')).toBeInTheDocument();
    expect(screen.getByText('GST (18% on Fees)')).toBeInTheDocument();
    expect(screen.getByTestId('grand-total')).toHaveTextContent('₹2,695.3');
  });

  it('submits promo code and displays inline error when invalid', () => {
    const onApply = vi.fn();
    render(
      <PricingBreakdownPanel
        quote={sampleQuote}
        canApplyPromo
        promoError="This promo code has expired or is not active yet."
        onApplyPromo={onApply}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText(/Promo code/i), {
      target: { value: 'welcome10' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onApply).toHaveBeenCalledWith('WELCOME10');
    expect(screen.getByTestId('promo-error')).toHaveTextContent('expired');
  });
});
