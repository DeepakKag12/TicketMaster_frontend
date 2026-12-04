import { useEffect, useState } from 'react';

export interface CountdownState {
  remainingSeconds: number;
  formatted: string;
  isFinalMinute: boolean;
  isExpired: boolean;
}

function computeRemaining(expiresAtIso: string | null | undefined): number {
  if (!expiresAtIso) return 0;
  const diffMs = new Date(expiresAtIso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / 1000));
}

/**
 * Server-synced countdown clock against authoritative UTC expiresAt timestamp.
 */
export function useSeatCountdown(expiresAtIso: string | null | undefined): CountdownState {
  const [remaining, setRemaining] = useState(() => computeRemaining(expiresAtIso));

  useEffect(() => {
    setRemaining(computeRemaining(expiresAtIso));
    if (!expiresAtIso) return;

    const timer = window.setInterval(() => {
      setRemaining(computeRemaining(expiresAtIso));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAtIso]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return {
    remainingSeconds: remaining,
    formatted,
    isFinalMinute: remaining > 0 && remaining <= 60,
    isExpired: Boolean(expiresAtIso) && remaining <= 0,
  };
}
