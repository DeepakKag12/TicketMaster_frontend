import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import { AlertTriangle, Clock, ShieldCheck, Users } from 'lucide-react';
import {
  demandApi,
  setStoredQueueToken,
  type QueueStatusResponse,
} from '@/features/demand/api/demand-api';
import { ApiError } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function WaitingRoomPage() {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const pushToast = useToastStore((s) => s.push);

  const [queueState, setQueueState] = useState<QueueStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const initialTotalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!showtimeId) return;
    if (!user) {
      openAuthModal('login');
      return;
    }

    let cancelled = false;
    const enterQueue = async () => {
      try {
        const res = await demandApi.joinQueue(showtimeId);
        if (cancelled) return;
        setQueueState(res);
        if (res.position > 0 && initialTotalRef.current == null) {
          initialTotalRef.current = res.position;
        }
        if (res.status === 'ADMITTED') {
          if (res.admissionToken) {
            setStoredQueueToken(showtimeId, res.admissionToken);
          }
          navigate(`/showtimes/${showtimeId}/seats`, { replace: true });
        }
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof ApiError ? err.message : 'Unable to enter virtual waiting room.';
        setError(message);
      }
    };

    void enterQueue();
    return () => {
      cancelled = true;
    };
  }, [showtimeId, user, openAuthModal, navigate]);

  // STOMP live updates + 4s polling fallback
  useEffect(() => {
    if (!showtimeId || !user || !queueState || queueState.status === 'ADMITTED') {
      return;
    }

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const brokerUrl = `${wsProtocol}//${window.location.host}/ws/websocket`;
    const client = new Client({
      brokerURL: brokerUrl,
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe(`/topic/queue/${showtimeId}`, () => {
          void refreshStatus();
        });
        client.subscribe(`/topic/queue/${showtimeId}/user/${user.id}`, (msg) => {
          try {
            const payload = JSON.parse(msg.body) as { admissionToken?: string };
            if (payload.admissionToken) {
              setStoredQueueToken(showtimeId, payload.admissionToken);
              pushToast({
                variant: 'success',
                title: 'You are admitted! Redirecting to seat map...',
              });
              navigate(`/showtimes/${showtimeId}/seats`, { replace: true });
            }
          } catch {
            void refreshStatus();
          }
        });
      },
    });
    client.activate();

    const refreshStatus = async () => {
      try {
        const next = await demandApi.getQueueStatus(showtimeId);
        setQueueState(next);
        if (next.status === 'ADMITTED') {
          if (next.admissionToken) {
            setStoredQueueToken(showtimeId, next.admissionToken);
          }
          navigate(`/showtimes/${showtimeId}/seats`, { replace: true });
        }
      } catch {
        // ignore transient poll errors
      }
    };

    const interval = window.setInterval(() => {
      void refreshStatus();
    }, 4000);

    return () => {
      window.clearInterval(interval);
      void client.deactivate();
    };
  }, [showtimeId, user, queueState, navigate, pushToast]);

  const handleDevAdmit = async () => {
    if (!showtimeId) return;
    setBusy(true);
    try {
      const res = await demandApi.devAdmitQueue(showtimeId, 25);
      setQueueState(res);
      if (res.status === 'ADMITTED') {
        if (res.admissionToken) {
          setStoredQueueToken(showtimeId, res.admissionToken);
        }
        pushToast({ variant: 'success', title: 'Admitted! 10-minute purchase window active.' });
        navigate(`/showtimes/${showtimeId}/seats`, { replace: true });
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to advance queue.';
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (!showtimeId) return;
    setBusy(true);
    try {
      await demandApi.leaveQueue(showtimeId);
      navigate(-1);
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sign in to enter the waiting room
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          One queue spot is reserved per verified ShowPass account for fair high-demand drops.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Sign In to Join Queue
        </button>
      </div>
    );
  }

  const pos = queueState?.position ?? 1;
  const startTotal = Math.max(initialTotalRef.current ?? pos, pos, 1);
  const progressPct =
    queueState?.status === 'ADMITTED'
      ? 100
      : Math.max(12, Math.min(95, Math.round(((startTotal - pos + 1) / startTotal) * 100)));

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            High-Demand Virtual Waiting Room
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Live Queue Connected
          </span>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-slate-950 sm:text-3xl dark:text-white">
          You are in line for tickets
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Fans are admitted in controlled batches so seat selection stays fast and reliable. Once
          admitted, you will have <strong>10 minutes</strong> to pick and hold your seats.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Your Queue Position
            </div>
            <p
              data-testid="queue-position"
              className="mt-1 text-3xl font-bold tabular-nums text-slate-950 dark:text-white"
            >
              #{queueState?.position ?? '—'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {queueState?.totalWaiting ?? 0} fans currently waiting
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Estimated Wait
            </div>
            <p
              data-testid="queue-eta"
              className="mt-1 text-3xl font-bold tabular-nums text-slate-950 dark:text-white"
            >
              {queueState ? `${Math.max(1, queueState.estimatedWaitSeconds)}s` : '—'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Batch size: {queueState?.batchSize ?? 25} every {queueState?.intervalSeconds ?? 5}s
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Queue progress</span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500 dark:bg-indigo-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <strong>Please do not refresh or open multiple tabs.</strong> Your place in line updates
            automatically via live sync.
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={handleLeave}
            disabled={busy}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Leave Queue
          </button>

          <button
            type="button"
            onClick={handleDevAdmit}
            disabled={busy}
            data-testid="dev-admit-btn"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Admit Me Now (Demo)
          </button>
        </div>
      </div>
    </div>
  );
}
