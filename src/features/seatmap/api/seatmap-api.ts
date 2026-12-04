import {
  getOrCreateDeviceFingerprint,
  getStoredQueueToken,
} from '@/features/demand/api/demand-api';
import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';

export type SeatMapResponse = components['schemas']['SeatMapResponse'];
export type SeatMapSectionDto = components['schemas']['SeatMapSectionDto'];
export type SeatMapItemDto = components['schemas']['SeatMapItemDto'];
export type SeatStatusView = components['schemas']['SeatStatusView'];
export type SeatSelectionMode = components['schemas']['SeatSelectionMode'];
export type AvailabilitySnapshotResponse = components['schemas']['AvailabilitySnapshotResponse'];
export type AcquireHoldRequest = components['schemas']['AcquireHoldRequest'];
export type HoldResponse = components['schemas']['HoldResponse'];
export type SuggestedAlternativeDto = components['schemas']['SuggestedAlternativeDto'];

export const seatmapApi = {
  getSeatMap: (showtimeId: string) =>
    apiRequest<SeatMapResponse>(`/showtimes/${showtimeId}/seat-map`),

  getAvailability: (showtimeId: string) =>
    apiRequest<AvailabilitySnapshotResponse>(`/showtimes/${showtimeId}/availability`),

  acquireHold: (showtimeId: string, idempotencyKey: string, body: AcquireHoldRequest) => {
    const queueToken = getStoredQueueToken(showtimeId);
    const headers: Record<string, string> = {
      'Idempotency-Key': idempotencyKey,
      'X-Device-Fingerprint': getOrCreateDeviceFingerprint(),
    };
    if (queueToken) {
      headers['X-Queue-Admission-Token'] = queueToken;
    }
    return apiRequest<HoldResponse>(`/showtimes/${showtimeId}/holds`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  },

  getHold: (holdToken: string) => apiRequest<HoldResponse>(`/holds/${holdToken}`),

  releaseHold: (holdToken: string) =>
    apiRequest<void>(`/holds/${holdToken}`, {
      method: 'DELETE',
    }),
};
