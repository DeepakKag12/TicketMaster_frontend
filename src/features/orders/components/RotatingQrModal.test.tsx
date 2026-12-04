import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RotatingQrModal } from './RotatingQrModal';
import { ordersApi, type TicketResponse } from '../api/orders-api';

const mockTicket: TicketResponse = {
  id: '00000000-0000-0000-0000-000000000001',
  orderId: '00000000-0000-0000-0000-000000000002',
  ticketCode: 'SP-ABCD1234',
  status: 'ACTIVE',
  showtimeId: '00000000-0000-0000-0000-000000000003',
  eventId: '00000000-0000-0000-0000-000000000004',
  eventTitle: 'Coldplay Live',
  eventSlug: 'coldplay-live',
  eventStatus: 'ON_SALE',
  venueName: 'DY Patil Stadium',
  cityName: 'Mumbai',
  showtimeStart: new Date(Date.now() + 86400000).toISOString(),
  sectionName: 'Pavilion VIP',
  rowLabel: 'A',
  seatNumber: '5',
  quantity: 1,
  faceValueMinorUnits: 899900,
  currency: 'INR',
  isUpcoming: true,
  pendingTransferId: null,
  pendingTransferToken: null,
  activeResaleListingId: null,
};

describe('RotatingQrModal', () => {
  it('renders rotating QR payload and countdown timer', async () => {
    vi.spyOn(ordersApi, 'getTicketQr').mockResolvedValue({
      ticketId: mockTicket.id,
      ticketCode: mockTicket.ticketCode,
      qrPayload: 'SP1.test.123.sig',
      window: 123,
      expiresAt: new Date(Date.now() + 14000).toISOString(),
      ttlSeconds: 14,
    });

    render(<RotatingQrModal ticket={mockTicket} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('qr-ttl')).toHaveTextContent('14s');
    });
    expect(screen.getByText('SP-ABCD1234')).toBeInTheDocument();
  });
});
