import { ArrowLeft, Lock, Rows3, Timer } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { usePageMeta } from '@/lib/use-page-meta';

export function ShowtimeSeatsPlaceholderPage() {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();

  usePageMeta({ title: 'Seat Map Preview (Phase 2)' });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader className="space-y-2">
          <Badge variant="accent" className="w-fit">
            Coming in Phase 2
          </Badge>
          <h1 className="font-display text-2xl font-extrabold">
            Interactive Seat Map & 10-Minute Hold Engine
          </h1>
          <p className="text-xs text-muted-foreground">Showtime ID: {showtimeId}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Phase 2 connects this showtime slot directly to ShowPass&apos;s interactive seat-map
            picker with optimistic STOMP WebSocket sync and distributed concurrency guarantees:
          </p>
          <ul className="space-y-2 text-sm text-foreground">
            <li className="flex items-start gap-2">
              <Rows3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Tiered stadium & auditorium SVG seat grid + General Admission zones</span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                Two-layer PostgreSQL row/partial-unique locks + Redis Lua atomic multi-seat holds
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Timer className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Live countdown hold banner and instant double-booking prevention</span>
            </li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Event
            </Button>
            <Button asChild>
              <Link to="/explore">Browse More Shows</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
