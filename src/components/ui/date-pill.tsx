import { cn } from '@/lib/utils';

export function DatePill({
  dayShort,
  dateNum,
  monthShort,
  active,
  onClick,
}: {
  dayShort: string;
  dateNum: string;
  monthShort: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex min-w-[64px] shrink-0 flex-col items-center rounded-lg border px-3 py-2 text-center transition-all duration-150 ease-out',
        active
          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
          : 'hover:border-primary/50 bg-surface text-foreground hover:bg-surface-muted',
      )}
    >
      <span className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
        {dayShort}
      </span>
      <span className="font-display text-lg font-bold leading-tight">{dateNum}</span>
      <span className="text-[11px] font-medium uppercase opacity-80">{monthShort}</span>
    </button>
  );
}
