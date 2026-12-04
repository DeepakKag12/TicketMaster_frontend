import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: 'bottom' | 'right';
}

export function Sheet({ open, onClose, title, children, side = 'bottom' }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={cn(
        'border bg-surface p-0 text-foreground shadow-elevated',
        side === 'bottom'
          ? 'mb-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-2xl'
          : 'my-0 ml-auto mr-0 h-dvh max-h-dvh w-[min(92vw,380px)] rounded-l-2xl',
      )}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-surface px-5 py-4">
        <h2 id={titleId} className="font-display text-base font-bold">
          {title}
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={`Close ${title}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
