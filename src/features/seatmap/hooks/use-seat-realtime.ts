import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';
import { env } from '@/lib/env';
import { useToastStore } from '@/stores/toast-store';
import {
  seatmapApi,
  type AvailabilitySnapshotResponse,
  type SeatMapResponse,
  type SeatStatusView,
} from '../api/seatmap-api';

export type RealtimeConnectionStatus = 'live' | 'reconnecting' | 'polling';

interface SeatDeltaItem {
  type: 'SEAT_LOCKED' | 'SEAT_RELEASED' | 'SEAT_BOOKED' | 'GA_UPDATED';
  showSeatId?: string | null;
  seatId?: string | null;
  sectionId?: string | null;
  gaRemaining?: number | null;
  publicStatus: SeatStatusView;
}

interface SeatDeltaBatch {
  showtimeId: string;
  fromVersion: number;
  toVersion: number;
  events: SeatDeltaItem[];
}

function buildStompWsUrl(): string {
  const base = env.VITE_WS_BASE_URL.replace(/\/$/, '');
  const wsBase = base.startsWith('https://')
    ? base.replace('https://', 'wss://')
    : base.startsWith('http://')
      ? base.replace('http://', 'ws://')
      : base;
  return `${wsBase}/websocket`;
}

/**
 * Subscribes to live STOMP seat deltas over WebSocket, applies patches to TanStack Query cache,
 * detects version gaps for snapshot resync, and falls back to 5s polling when disconnected.
 */
export function useSeatRealtime({
  showtimeId,
  activeHoldSeatIds,
  draftSeatIds,
  onDraftSeatStolen,
}: {
  showtimeId: string;
  activeHoldSeatIds: Set<string>;
  draftSeatIds: Set<string>;
  onDraftSeatStolen: (seatIds: string[]) => void;
}) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const [status, setStatus] = useState<RealtimeConnectionStatus>('reconnecting');

  const lastVersionRef = useRef<number>(0);
  const activeHoldRef = useRef(activeHoldSeatIds);
  const draftRef = useRef(draftSeatIds);
  const onStolenRef = useRef(onDraftSeatStolen);

  activeHoldRef.current = activeHoldSeatIds;
  draftRef.current = draftSeatIds;
  onStolenRef.current = onDraftSeatStolen;

  const syncSnapshot = async () => {
    try {
      const snap: AvailabilitySnapshotResponse = await seatmapApi.getAvailability(showtimeId);
      lastVersionRef.current = snap.availabilityVersion;
      const seatStatusMap = new Map(snap.seats.map((s) => [s.seatId, s.status]));
      const gaMap = new Map(snap.gaSections.map((g) => [g.sectionId, g.remaining]));

      queryClient.setQueryData<SeatMapResponse>(['seat-map', showtimeId], (old) => {
        if (!old) return old;
        const nextSeats = old.seats.map((seat) => {
          const updated = seatStatusMap.get(seat.seatId);
          return updated ? { ...seat, status: updated } : seat;
        });
        const availCounts = new Map<string, number>();
        for (const s of nextSeats) {
          if (s.status === 'AVAILABLE') {
            availCounts.set(s.sectionId, (availCounts.get(s.sectionId) ?? 0) + 1);
          }
        }
        const nextSections = old.sections.map((sec) => {
          const gaRem = gaMap.get(sec.id);
          if (gaRem !== undefined) {
            return { ...sec, gaRemaining: gaRem, availableCount: gaRem };
          }
          return { ...sec, availableCount: availCounts.get(sec.id) ?? 0 };
        });
        return {
          ...old,
          availabilityVersion: snap.availabilityVersion,
          seats: nextSeats,
          sections: nextSections,
        };
      });
    } catch {
      // Ignore transient poll error; next interval or reconnect retries
    }
  };

  useEffect(() => {
    if (!showtimeId) return;

    const currentMap = queryClient.getQueryData<SeatMapResponse>(['seat-map', showtimeId]);
    if (currentMap) {
      lastVersionRef.current = currentMap.availabilityVersion;
    }

    let disconnectedAtLeastOnce = false;
    const client = new Client({
      brokerURL: buildStompWsUrl(),
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        setStatus('live');
        if (disconnectedAtLeastOnce) {
          void syncSnapshot();
        }
        client.subscribe(`/topic/showtimes/${showtimeId}/seats`, (frame) => {
          try {
            const batch = JSON.parse(frame.body) as SeatDeltaBatch;
            if (lastVersionRef.current > 0 && batch.fromVersion > lastVersionRef.current + 1) {
              void syncSnapshot();
              return;
            }
            lastVersionRef.current = Math.max(lastVersionRef.current, batch.toVersion);

            const stolenSeatIds: string[] = [];
            const seatPatches = new Map<string, SeatStatusView>();
            const gaPatches = new Map<string, number>();

            for (const ev of batch.events) {
              if (ev.type === 'GA_UPDATED' && ev.sectionId && typeof ev.gaRemaining === 'number') {
                gaPatches.set(ev.sectionId, ev.gaRemaining);
              } else if (ev.seatId) {
                const isMine = ev.publicStatus === 'LOCKED' && activeHoldRef.current.has(ev.seatId);
                const resolved: SeatStatusView = isMine ? 'MINE_LOCKED' : ev.publicStatus;
                seatPatches.set(ev.seatId, resolved);

                if (
                  (ev.publicStatus === 'LOCKED' || ev.publicStatus === 'BOOKED') &&
                  !activeHoldRef.current.has(ev.seatId) &&
                  draftRef.current.has(ev.seatId)
                ) {
                  stolenSeatIds.push(ev.seatId);
                }
              }
            }

            if (stolenSeatIds.length > 0) {
              onStolenRef.current(stolenSeatIds);
              pushToast({
                variant: 'error',
                title: 'Seat held by another fan',
                description: `${stolenSeatIds.length} seat(s) in your selection were just taken.`,
              });
            }

            queryClient.setQueryData<SeatMapResponse>(['seat-map', showtimeId], (old) => {
              if (!old) return old;
              const nextSeats =
                seatPatches.size === 0
                  ? old.seats
                  : old.seats.map((seat) => {
                      const next = seatPatches.get(seat.seatId);
                      return next ? { ...seat, status: next } : seat;
                    });

              const availCounts = new Map<string, number>();
              for (const s of nextSeats) {
                if (s.status === 'AVAILABLE') {
                  availCounts.set(s.sectionId, (availCounts.get(s.sectionId) ?? 0) + 1);
                }
              }

              const nextSections = old.sections.map((sec) => {
                const gaRem = gaPatches.get(sec.id);
                if (gaRem !== undefined) {
                  return { ...sec, gaRemaining: gaRem, availableCount: gaRem };
                }
                if (sec.kind === 'RESERVED') {
                  return { ...sec, availableCount: availCounts.get(sec.id) ?? 0 };
                }
                return sec;
              });

              return {
                ...old,
                availabilityVersion: Math.max(old.availabilityVersion, batch.toVersion),
                seats: nextSeats,
                sections: nextSections,
              };
            });
          } catch {
            // Ignore malformed frame
          }
        });
      },
      onWebSocketClose: () => {
        disconnectedAtLeastOnce = true;
        setStatus('polling');
      },
      onStompError: () => {
        disconnectedAtLeastOnce = true;
        setStatus('polling');
      },
    });

    client.activate();

    return () => {
      void client.deactivate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showtimeId]);

  // Polling fallback whenever WS is disconnected
  useEffect(() => {
    if (!showtimeId || status === 'live') return;
    const poll = window.setInterval(() => {
      void syncSnapshot();
    }, 5000);
    return () => window.clearInterval(poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showtimeId, status]);

  return { connectionStatus: status, resyncNow: syncSnapshot };
}
