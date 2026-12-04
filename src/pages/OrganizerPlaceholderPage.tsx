import { useQuery } from '@tanstack/react-query';
import { CalendarPlus, LayoutDashboard, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RoleGuard } from '@/components/layout/RouteGuards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { authApi } from '@/features/auth/api/auth-api';
import { usePageMeta } from '@/lib/use-page-meta';
import { useAuthStore } from '@/stores/auth-store';

function OrganizerContent() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['organizer-summary', user?.id],
    queryFn: () => authApi.organizerSummary(),
    enabled: Boolean(user),
  });

  if (isLoading) {
    return <Skeleton className="h-48 w-full rounded-card" />;
  }

  if (isError || !data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="bg-primary/15 flex h-10 w-10 items-center justify-center rounded-lg text-primary">
              <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">{data.area}</h2>
              <p className="text-xs text-muted-foreground">Authorized Role: {data.role}</p>
            </div>
          </div>
          <Badge variant="success">RBAC Verified</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{data.message}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-surface-muted/50 rounded-lg border p-4">
              <p className="text-xs font-medium text-muted-foreground">Active Catalog Events</p>
              <p className="mt-1 font-display text-2xl font-extrabold">{data.managedEventCount}</p>
            </div>
            <div className="bg-surface-muted/50 rounded-lg border p-4">
              <p className="text-xs font-medium text-muted-foreground">Event Builder</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                <CalendarPlus className="h-4 w-4 text-primary" aria-hidden="true" />
                Scheduled for Phase 5
              </p>
            </div>
            <div className="bg-surface-muted/50 rounded-lg border p-4">
              <p className="text-xs font-medium text-muted-foreground">Gate QR Scanner</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                <QrCode className="h-4 w-4 text-primary" aria-hidden="true" />
                Scheduled for Phase 5
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link to="/">Back to Discovery</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function OrganizerPlaceholderPage() {
  usePageMeta({ title: 'Organizer Studio' });
  return (
    <RoleGuard allowedRoles={['ORGANIZER', 'ADMIN']}>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <header>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Organizer Studio
          </h1>
          <p className="text-sm text-muted-foreground">
            Protected organizer control plane verified against Spring Security RBAC.
          </p>
        </header>
        <OrganizerContent />
      </div>
    </RoleGuard>
  );
}
