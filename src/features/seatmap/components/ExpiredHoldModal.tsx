import { TimerOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface ExpiredHoldModalProps {
  open: boolean;
  eventSlug?: string;
  onRestartSelection: () => void;
}

/**
 * Informs the fan when their temporary hold expires and returns inventory to general sale.
 */
export function ExpiredHoldModal({ open, eventSlug, onRestartSelection }: ExpiredHoldModalProps) {
  return (
    <Modal
      open={open}
      onClose={onRestartSelection}
      title="Your seat hold expired"
      description="Your 10-minute reservation window timed out and those seats returned to general sale."
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-foreground">
          <TimerOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            To keep ticket releases fair for every fan, unpaid holds expire automatically when the
            timer hits 00:00.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onRestartSelection}>
            Pick Fresh Seats
          </Button>
          <Button asChild>
            <Link to={eventSlug ? `/events/${eventSlug}` : '/explore'}>Return to Event Page</Link>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
