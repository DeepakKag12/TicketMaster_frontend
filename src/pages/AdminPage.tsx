import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { deliveryApi } from '@/features/delivery/api/delivery-api';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

function formatInr(minor: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(minor / 100);
}

export function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const addToast = useToastStore((s) => s.push);
  const queryClient = useQueryClient();
  const [actionFilter, setActionFilter] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  const overviewQuery = useQuery({
    queryKey: ['admin-overview'],
    queryFn: deliveryApi.getAdminOverview,
    enabled: isAdmin,
  });

  const organizersQuery = useQuery({
    queryKey: ['admin-organizers'],
    queryFn: deliveryApi.listAdminOrganizers,
    enabled: isAdmin,
  });

  const eventsQuery = useQuery({
    queryKey: ['admin-events'],
    queryFn: deliveryApi.listAdminEvents,
    enabled: isAdmin,
  });

  const auditQuery = useQuery({
    queryKey: ['admin-audit-logs', actionFilter],
    queryFn: () => deliveryApi.listAuditLogs(actionFilter || undefined),
    enabled: isAdmin,
  });

  const orgStatusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      deliveryApi.updateOrganizerStatus(userId, status),
    onSuccess: () => {
      addToast({ title: 'Organizer status updated', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-organizers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
  });

  const moderationMutation = useMutation({
    mutationFn: ({ eventId, status }: { eventId: string; status: string }) =>
      deliveryApi.updateEventModeration(eventId, status),
    onSuccess: () => {
      addToast({ title: 'Event moderation updated', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
  });

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="text-xl font-bold">Admin Console Access Required</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Sign in as <code>admin@showpass.dev</code> to access platform moderation and audit logs.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold" data-testid="admin-heading">
          <ShieldCheck className="h-6 w-6 text-rose-600" /> Platform Admin Console
        </h1>
        <p className="text-sm text-zinc-500">
          Approve organizers, moderate events, and inspect immutable security audit logs.
        </p>
      </div>

      {overviewQuery.data && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-zinc-500">Users / Organizers</div>
            <div className="mt-1 text-2xl font-bold">
              {overviewQuery.data.totalUsers} / {overviewQuery.data.totalOrganizers}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-zinc-500">Total Events</div>
            <div className="mt-1 text-2xl font-bold">{overviewQuery.data.totalEvents}</div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-zinc-500">Confirmed GMV</div>
            <div className="mt-1 text-2xl font-bold">
              {formatInr(overviewQuery.data.grossGmvMinor)}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-zinc-500">Audit Events</div>
            <div className="mt-1 text-2xl font-bold">{overviewQuery.data.totalAuditLogs}</div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold">Organizers</h2>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {organizersQuery.data?.map((org) => (
              <div key={org.userId} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-medium">{org.displayName}</div>
                  <div className="text-xs text-zinc-500">
                    {org.email} • {org.verificationStatus} • {org.eventCount} events
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      orgStatusMutation.mutate({ userId: org.userId, status: 'APPROVED' })
                    }
                    className="rounded border border-emerald-300 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      orgStatusMutation.mutate({ userId: org.userId, status: 'SUSPENDED' })
                    }
                    className="rounded border border-rose-300 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Suspend
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold">Event Moderation</h2>
          <div className="max-h-72 divide-y divide-zinc-200 overflow-y-auto dark:divide-zinc-800">
            {eventsQuery.data?.slice(0, 15).map((ev) => (
              <div key={ev.id} className="flex items-center justify-between py-2 text-sm">
                <div className="min-w-0 pr-2">
                  <div className="truncate font-medium">{ev.title}</div>
                  <div className="text-xs text-zinc-500">
                    {ev.organizerEmail} • {ev.moderationStatus}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    moderationMutation.mutate({
                      eventId: ev.id,
                      status: ev.moderationStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                    })
                  }
                  className="shrink-0 rounded border border-zinc-300 px-2.5 py-1 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700"
                >
                  {ev.moderationStatus === 'ACTIVE' ? 'Suspend' : 'Restore'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent Audit Trail</h2>
          <input
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter by action..."
            className="rounded-lg border border-zinc-300 px-3 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div className="max-h-80 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
              <tr>
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Target</th>
                <th className="py-2">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {auditQuery.data?.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap py-2 pr-3 text-zinc-500">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2 pr-3">{row.actorEmail ?? 'system'}</td>
                  <td className="py-2 pr-3 font-mono font-semibold">{row.action}</td>
                  <td className="py-2 pr-3">{row.targetType}</td>
                  <td className="max-w-xs truncate py-2 font-mono text-zinc-500">
                    {row.metadataJson}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
