import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FilterChip({
  label,
  active = false,
  onClick,
  onRemove,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 ease-out',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-surface text-foreground hover:bg-surface-muted',
      )}
    >
      <span>{label}</span>
      {active && onRemove && (
        <X
          className="h-3.5 w-3.5 opacity-90"
          aria-hidden="true"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        />
      )}
    </button>
  );
}
