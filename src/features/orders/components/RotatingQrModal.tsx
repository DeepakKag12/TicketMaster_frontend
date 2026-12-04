import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ordersApi, type TicketQrResponse, type TicketResponse } from '../api/orders-api';

interface RotatingQrModalProps {
  ticket: TicketResponse | null;
  onClose: () => void;
}

export function RotatingQrModal({ ticket, onClose }: RotatingQrModalProps) {
  const [qr, setQr] = useState<TicketQrResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(15);

  useEffect(() => {
    if (!ticket) {
      setQr(null);
      return;
    }
    let active = true;
    const fetchQr = async () => {
      try {
        const res = await ordersApi.getTicketQr(ticket.id);
        if (!active) return;
        setQr(res);
        setSecondsLeft(Math.max(1, res.ttlSeconds));
      } catch {
        // ignore transient errors
      }
    };

    void fetchQr();
    const tick = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void fetchQr();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      active = false;
      window.clearInterval(tick);
    };
  }, [ticket]);

  if (!ticket) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Rotating Ticket QR"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl border bg-surface p-6 shadow-elevated">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              SafeTix Rotating Pass
            </span>
            <h2 className="mt-2 font-display text-lg font-bold text-foreground">
              {ticket.eventTitle}
            </h2>
            <p className="text-xs text-muted-foreground">
              {ticket.rowLabel
                ? `${ticket.sectionName} • Row ${ticket.rowLabel}, Seat ${ticket.seatNumber}`
                : `${ticket.sectionName} × ${ticket.quantity}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-xl border bg-white p-5">
          {qr ? (
            <QRCodeSVG value={qr.qrPayload} size={200} level="M" />
          ) : (
            <div className="h-[200px] w-[200px] animate-pulse rounded bg-slate-100" />
          )}
          <p className="mt-3 font-mono text-xs font-bold text-slate-800">{ticket.ticketCode}</p>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Barcode refreshes automatically</span>
            <span data-testid="qr-ttl" className="font-bold tabular-nums text-primary">
              {secondsLeft}s
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-primary transition-all duration-1000"
              style={{ width: `${Math.min(100, Math.round((secondsLeft / 15) * 100))}%` }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Screenshots are invalid after 15 seconds. Show this live screen at the venue gate.
          </p>
        </div>
      </div>
    </div>
  );
}
