import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';
import { env } from '@/lib/env';

export type CreateOrderRequest = components['schemas']['CreateOrderRequest'];
export type OrderSummaryResponse = components['schemas']['OrderSummaryResponse'];
export type OrderResponse = components['schemas']['OrderResponse'];
export type TicketResponse = components['schemas']['TicketResponse'];
export type TicketQrResponse = components['schemas']['TicketQrResponse'];
export type TicketTransferResponse = components['schemas']['TicketTransferResponse'];
export type ResaleListingResponse = components['schemas']['ResaleListingResponse'];

export const ordersApi = {
  createOrder: (idempotencyKey: string, body: CreateOrderRequest) =>
    apiRequest<OrderResponse>('/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(body),
    }),

  listOrders: () => apiRequest<OrderSummaryResponse[]>('/orders'),

  getOrder: (orderId: string) => apiRequest<OrderResponse>(`/orders/${orderId}`),

  payOrder: (orderId: string, simulatedOutcome: 'SUCCEEDED' | 'FAILED' = 'SUCCEEDED') =>
    apiRequest<OrderResponse>(`/orders/${orderId}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod: 'MOCK_CARD', simulatedOutcome }),
    }),

  refundOrder: (orderId: string) =>
    apiRequest<OrderResponse>(`/orders/${orderId}/refund`, {
      method: 'POST',
    }),

  listMyTickets: () => apiRequest<TicketResponse[]>('/tickets'),

  getTicketQr: (ticketId: string) => apiRequest<TicketQrResponse>(`/tickets/${ticketId}/qr`),

  getTicketPdfUrl: (ticketId: string) => {
    const base = env.VITE_API_BASE_URL.replace(/\/$/, '');
    return `${base}/tickets/${ticketId}/pdf`;
  },

  initiateTransfer: (ticketId: string, recipientEmail: string) =>
    apiRequest<TicketTransferResponse>(`/tickets/${ticketId}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ recipientEmail }),
    }),

  acceptTransfer: (transferToken: string) =>
    apiRequest<TicketResponse>(`/transfers/${transferToken}/accept`, {
      method: 'POST',
    }),

  cancelTransfer: (transferId: string) =>
    apiRequest<void>(`/transfers/${transferId}`, {
      method: 'DELETE',
    }),

  listResaleListings: (eventId?: string) =>
    apiRequest<ResaleListingResponse[]>(
      eventId ? `/resale/listings?eventId=${encodeURIComponent(eventId)}` : '/resale/listings',
    ),

  createResaleListing: (ticketId: string, askingPriceMinorUnits: number) =>
    apiRequest<ResaleListingResponse>('/resale/listings', {
      method: 'POST',
      body: JSON.stringify({ ticketId, askingPriceMinorUnits }),
    }),

  cancelResaleListing: (listingId: string) =>
    apiRequest<void>(`/resale/listings/${listingId}`, {
      method: 'DELETE',
    }),

  purchaseResaleListing: (listingId: string, idempotencyKey: string) =>
    apiRequest<TicketResponse>(`/resale/listings/${listingId}/purchase`, {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
    }),
};
