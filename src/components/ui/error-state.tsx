import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from './button';

export function ErrorState({
  title = 'Could not load this section',
  description = 'Please check your connection and try again.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="border-danger/30 flex flex-col items-center justify-center rounded-card border bg-surface px-6 py-10 text-center"
    >
      <div className="bg-danger/10 mb-3 flex h-11 w-11 items-center justify-center rounded-full text-danger">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="font-display text-base font-bold text-foreground">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
    </div>
  );
}
