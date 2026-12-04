import { Repeat, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { usePageMeta } from '@/lib/use-page-meta';

export function ResalePlaceholderPage() {
  usePageMeta({ title: 'Verified Fan Resale (Phase 4)' });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader className="space-y-2">
          <Badge variant="accent" className="w-fit">
            Coming in Phase 4
          </Badge>
          <h1 className="font-display text-2xl font-extrabold">Verified Fan-to-Fan Resale</h1>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            ShowPass prevents black-market scalping through face-value price caps (115% ceiling) and
            cryptographic rotating QR ticket reissue upon transfer.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="bg-surface-muted/50 rounded-lg border p-3.5 text-xs">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                <Repeat className="h-4 w-4 text-primary" aria-hidden="true" />
                Atomic Ownership Swap
              </p>
              <p className="text-muted-foreground">
                Old ticket barcodes invalidate immediately upon resale confirmation.
              </p>
            </div>
            <div className="bg-surface-muted/50 rounded-lg border p-3.5 text-xs">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                Anti-Scalping Cap
              </p>
              <p className="text-muted-foreground">
                Server-enforced resale price limits configured via environment rules.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link to="/explore">Browse Primary Tickets</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
