import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudDownload,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { deliveryApi, type GateVerifyResult } from '@/features/delivery/api/delivery-api';
import {
  clearQueuedOfflineScans,
  listQueuedOfflineScans,
  loadManifestOffline,
  queueOfflineScan,
  saveManifestOffline,
} from '@/features/delivery/utils/offline-gate-db';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function ScannerPage() {
  const user = useAuthStore((s) => s.user);
  const addToast = useToastStore((s) => s.push);

  const [eventId, setEventId] = useState('');
  const [showtimeId, setShowtimeId] = useState('');
  const [qrPayload, setQrPayload] = useState('');
  const [offlineMode, setOfflineMode] = useState(!navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(0);
  const [manifestCount, setManifestCount] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<GateVerifyResult | null>(null);

  const isAllowed =
    user?.role === 'SCANNER' || user?.role === 'ORGANIZER' || user?.role === 'ADMIN';

  useEffect(() => {
    listQueuedOfflineScans()
      .then((items) => setQueuedCount(items.length))
      .catch(() => {});
  }, []);

  async function handleDownloadManifest() {
    if (!eventId.trim()) return;
    try {
      const manifest = await deliveryApi.getGateManifest(eventId.trim());
      await saveManifestOffline(manifest);
      setManifestCount(manifest.tickets.length);
      addToast({
        title: `Saved ${manifest.tickets.length} tickets for offline entry`,
        variant: 'success',
      });
    } catch (err) {
      addToast({ title: (err as Error).message, variant: 'error' });
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!showtimeId.trim() || !qrPayload.trim()) return;
    const scanId = `scan_${crypto.randomUUID()}`;

    if (offlineMode) {
      const cached = eventId ? await loadManifestOffline(eventId.trim()) : null;
      await queueOfflineScan({
        clientScanId: scanId,
        showtimeId: showtimeId.trim(),
        qrPayload: qrPayload.trim(),
        scannedAt: new Date().toISOString(),
      });
      const updatedQueue = await listQueuedOfflineScans();
      setQueuedCount(updatedQueue.length);

      const matched = cached?.tickets.find(
        (t) =>
          t.ticketCode.toUpperCase() === qrPayload.trim().toUpperCase() ||
          qrPayload.includes(t.ticketId),
      );
      setLastResult({
        status: matched ? 'VALID' : 'INVALID',
        ticketId: matched?.ticketId ?? null,
        ticketCode: matched?.ticketCode ?? qrPayload.trim(),
        sectionName: matched?.sectionName ?? null,
        rowLabel: matched?.rowLabel ?? null,
        seatNumber: matched?.seatNumber ?? null,
        attendeeName: matched?.attendeeName ?? 'Offline Queued Scan',
        checkedInAt: new Date().toISOString(),
        message: matched
          ? 'Verified against offline IndexedDB manifest & queued for sync.'
          : 'Queued for online verification (not found in local manifest).',
      });
      setQrPayload('');
      return;
    }

    try {
      const result = await deliveryApi.verifyGateScan({
        showtimeId: showtimeId.trim(),
        qrPayload: qrPayload.trim(),
        clientScanId: scanId,
        manualCodeFallback: true,
      });
      setLastResult(result);
      setQrPayload('');
    } catch (err) {
      addToast({ title: (err as Error).message, variant: 'error' });
    }
  }

  async function handleSyncQueue() {
    const items = await listQueuedOfflineScans();
    if (items.length === 0) return;
    try {
      const results = await deliveryApi.syncGateScans(items);
      await clearQueuedOfflineScans(results.map((r) => r.clientScanId));
      setQueuedCount(0);
      addToast({ title: `Synced ${results.length} offline scans`, variant: 'success' });
    } catch (err) {
      addToast({ title: (err as Error).message, variant: 'error' });
    }
  }

  if (!isAllowed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="text-xl font-bold">Gate Staff Access Required</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Sign in as <code>scanner@showpass.dev</code>, <code>organizer@showpass.dev</code>, or{' '}
          <code>admin@showpass.dev</code> to scan tickets.
        </p>
      </div>
    );
  }

  const isSuccess = lastResult?.status === 'VALID';
  const isDuplicate = lastResult?.status === 'ALREADY_USED';

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold" data-testid="scanner-heading">
            <ScanLine className="h-6 w-6 text-rose-600" /> Gate Scanner PWA
          </h1>
          <p className="text-sm text-zinc-500">
            Verify SafeTix rotating QR codes or manual pass codes with offline IndexedDB sync.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOfflineMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
            offlineMode
              ? 'bg-amber-500 text-zinc-950'
              : 'border border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
          }`}
        >
          <WifiOff className="h-3.5 w-3.5" />
          {offlineMode ? 'Offline Mode ON' : 'Online Mode'}
        </button>
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <label className="text-xs font-medium text-zinc-500">
            Event ID (for offline manifest)
          </label>
          <div className="mt-1 flex gap-2">
            <input
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              placeholder="Event UUID"
              className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="button"
              onClick={handleDownloadManifest}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700"
              title="Download offline manifest"
            >
              <CloudDownload className="h-3.5 w-3.5" />
            </button>
          </div>
          {manifestCount !== null && (
            <p className="mt-1 text-[11px] text-emerald-600">
              Cached {manifestCount} tickets in IndexedDB
            </p>
          )}
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-500">Showtime ID *</label>
          <input
            value={showtimeId}
            onChange={(e) => setShowtimeId(e.target.value)}
            placeholder="Showtime UUID"
            data-testid="scanner-showtime-input"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          />
          {queuedCount > 0 && (
            <button
              type="button"
              onClick={handleSyncQueue}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
            >
              <RefreshCw className="h-3 w-3" /> Sync {queuedCount} queued offline scans
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={handleVerify}
        className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <label className="text-sm font-medium">Rotating QR Payload or Ticket Code</label>
        <input
          value={qrPayload}
          onChange={(e) => setQrPayload(e.target.value)}
          placeholder="SP1.<ticketId>.<window>.<sig> or SP-XXXX"
          data-testid="scanner-qr-input"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <button
          type="submit"
          data-testid="scanner-verify-btn"
          className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Verify &amp; Check In
        </button>
      </form>

      {lastResult && (
        <div
          data-testid="scanner-result-card"
          className={`rounded-xl border p-5 ${
            isSuccess
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
              : isDuplicate
                ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100'
                : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
          }`}
        >
          <div className="flex items-center gap-2 text-lg font-bold">
            {isSuccess ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            ) : (
              <XCircle className="h-6 w-6 text-rose-600" />
            )}
            <span>{lastResult.status}</span>
          </div>
          <p className="mt-1 text-sm">{lastResult.message}</p>
          {lastResult.ticketCode && (
            <div className="border-current/15 mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
              <div>Code: {lastResult.ticketCode}</div>
              <div>Attendee: {lastResult.attendeeName}</div>
              <div>
                Seat: {lastResult.sectionName}{' '}
                {lastResult.rowLabel ? `${lastResult.rowLabel}-${lastResult.seatNumber}` : 'GA'}
              </div>
              {lastResult.checkedInAt && (
                <div>Time: {new Date(lastResult.checkedInAt).toLocaleTimeString()}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
