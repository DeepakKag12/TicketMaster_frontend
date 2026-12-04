import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';

export type QueueStatusResponse = components['schemas']['QueueStatusResponse'];
export type PriceQuoteRequest = components['schemas']['PriceQuoteRequest'];
export type PriceQuoteResponse = components['schemas']['PriceQuoteResponse'];
export type HoldResponse = components['schemas']['HoldResponse'];

const QUEUE_TOKEN_PREFIX = 'showpass:queue_token:';
const DEVICE_FP_KEY = 'showpass:device_fp';

export function getStoredQueueToken(showtimeId: string): string | null {
  try {
    return sessionStorage.getItem(`${QUEUE_TOKEN_PREFIX}${showtimeId}`);
  } catch {
    return null;
  }
}

export function setStoredQueueToken(showtimeId: string, token: string): void {
  try {
    sessionStorage.setItem(`${QUEUE_TOKEN_PREFIX}${showtimeId}`, token);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredQueueToken(showtimeId: string): void {
  try {
    sessionStorage.removeItem(`${QUEUE_TOKEN_PREFIX}${showtimeId}`);
  } catch {
    // ignore
  }
}

export function getOrCreateDeviceFingerprint(): string {
  try {
    const existing = localStorage.getItem(DEVICE_FP_KEY);
    if (existing) return existing;
    const generated = `fp_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    localStorage.setItem(DEVICE_FP_KEY, generated);
    return generated;
  } catch {
    return 'fp_browser_fallback';
  }
}

export const demandApi = {
  joinQueue: (showtimeId: string) =>
    apiRequest<QueueStatusResponse>(`/showtimes/${showtimeId}/queue/join`, {
      method: 'POST',
    }),

  getQueueStatus: (showtimeId: string) =>
    apiRequest<QueueStatusResponse>(`/showtimes/${showtimeId}/queue/status`),

  leaveQueue: (showtimeId: string) =>
    apiRequest<void>(`/showtimes/${showtimeId}/queue/leave`, {
      method: 'DELETE',
    }),

  devAdmitQueue: (showtimeId: string, count = 10) =>
    apiRequest<QueueStatusResponse>(`/showtimes/${showtimeId}/queue/dev-admit?count=${count}`, {
      method: 'POST',
    }),

  quotePrice: (body: PriceQuoteRequest) =>
    apiRequest<PriceQuoteResponse>('/pricing/quote', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  applyHoldPromo: (holdToken: string, promoCode: string) =>
    apiRequest<HoldResponse>(`/holds/${holdToken}/promo`, {
      method: 'POST',
      body: JSON.stringify({ promoCode }),
    }),

  removeHoldPromo: (holdToken: string) =>
    apiRequest<HoldResponse>(`/holds/${holdToken}/promo`, {
      method: 'DELETE',
    }),
};
