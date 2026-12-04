import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  CalendarPlus,
  Download,
  KeyRound,
  Plus,
  ShieldAlert,
  Trash2,
  UserPlus,
} from 'lucide-react';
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

export function OrganizerPage() {
  const user = useAuthStore((s) => s.user);
  const addToast = useToastStore((s) => s.push);
  const queryClient = useQueryClient();

  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [tab, setTab] = useState<'overview' | 'create' | 'presales' | 'staff'>('overview');

  // Create event form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('CONCERTS');
  const [genre, setGenre] = useState('Live Music');
  const [language, setLanguage] = useState('English');
  const [durationMins, setDurationMins] = useState(120);
  const [highDemand, setHighDemand] = useState(false);

  // Showtime form state
  const [venueId, setVenueId] = useState('');
  const [startsAt, setStartsAt] = useState(
    new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 16),
  );
  const [basePriceInr, setBasePriceInr] = useState(1500);

  // Presale form state
  const [presaleName, setPresaleName] = useState('Fan Club Early Access');
  const [presaleCode, setPresaleCode] = useState('FANCLUB50');
  const [presaleLimit, setPresaleLimit] = useState(2);

  // Staff assign state
  const [staffEmail, setStaffEmail] = useState('scanner@showpass.dev');

  const isAllowed = user?.role === 'ORGANIZER' || user?.role === 'ADMIN';

  const eventsQuery = useQuery({
    queryKey: ['organizer-events'],
    queryFn: deliveryApi.listEvents,
    enabled: isAllowed,
  });

  const venuesQuery = useQuery({
    queryKey: ['organizer-venues'],
    queryFn: deliveryApi.listVenues,
    enabled: isAllowed,
  });

  const activeEventId = selectedEventId || eventsQuery.data?.[0]?.id || '';

  const analyticsQuery = useQuery({
    queryKey: ['organizer-analytics', activeEventId],
    queryFn: () => deliveryApi.getAnalytics(activeEventId),
    enabled: isAllowed && Boolean(activeEventId),
  });

  const presalesQuery = useQuery({
    queryKey: ['organizer-presales', activeEventId],
    queryFn: () => deliveryApi.listPresales(activeEventId),
    enabled: isAllowed && Boolean(activeEventId) && tab === 'presales',
  });

  const staffQuery = useQuery({
    queryKey: ['organizer-staff', activeEventId],
    queryFn: () => deliveryApi.listStaff(activeEventId),
    enabled: isAllowed && Boolean(activeEventId) && tab === 'staff',
  });

  const createEventMutation = useMutation({
    mutationFn: () =>
      deliveryApi.createEvent({
        title,
        description,
        category,
        genre,
        language,
        durationMins,
        highDemand,
        ticketLimitPerOrder: 6,
      }),
    onSuccess: (res) => {
      addToast({ title: 'Event created', variant: 'success' });
      setTitle('');
      setDescription('');
      setSelectedEventId(res.id);
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      setTab('overview');
    },
    onError: (err: Error) => addToast({ title: err.message, variant: 'error' }),
  });

  const createShowtimeMutation = useMutation({
    mutationFn: () =>
      deliveryApi.createShowtime(activeEventId, {
        venueId: venueId || venuesQuery.data?.[0]?.id || '',
        startsAt: new Date(startsAt).toISOString(),
        basePriceMinor: basePriceInr * 100,
      }),
    onSuccess: () => {
      addToast({ title: 'Showtime scheduled & seats materialized', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['organizer-analytics', activeEventId] });
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    },
    onError: (err: Error) => addToast({ title: err.message, variant: 'error' }),
  });

  const createPresaleMutation = useMutation({
    mutationFn: () =>
      deliveryApi.createPresale(activeEventId, {
        name: presaleName,
        stageType: 'CODE',
        startsAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        endsAt: new Date(Date.now() + 7 * 86400 * 1000).toISOString(),
        ticketLimitOverride: presaleLimit,
        codes: [presaleCode.trim().toUpperCase()],
        maxUsesPerCode: 100,
        perUserLimit: 2,
      }),
    onSuccess: () => {
      addToast({ title: 'Presale stage created', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['organizer-presales', activeEventId] });
    },
    onError: (err: Error) => addToast({ title: err.message, variant: 'error' }),
  });

  const assignStaffMutation = useMutation({
    mutationFn: () =>
      deliveryApi.assignStaff(activeEventId, { email: staffEmail, staffRole: 'SCANNER' }),
    onSuccess: () => {
      addToast({ title: 'Scanner assigned to event', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['organizer-staff', activeEventId] });
    },
    onError: (err: Error) => addToast({ title: err.message, variant: 'error' }),
  });

  const removeStaffMutation = useMutation({
    mutationFn: (staffUserId: string) => deliveryApi.removeStaff(activeEventId, staffUserId),
    onSuccess: () => {
      addToast({ title: 'Staff removed', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['organizer-staff', activeEventId] });
    },
  });

  if (!isAllowed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="text-xl font-bold">Organizer Access Required</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Sign in as <code>organizer@showpass.dev</code> or <code>admin@showpass.dev</code> to
          manage events, presales, gate staff, and analytics.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="organizer-heading">
            Organizer Studio
          </h1>
          <p className="text-sm text-zinc-500">
            Manage events, showtimes, presale access stages, gate staff, and sales reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['overview', 'Analytics & Showtimes'],
              ['create', 'New Event'],
              ['presales', 'Presale Stages'],
              ['staff', 'Gate Staff'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                tab === key
                  ? 'bg-rose-600 text-white'
                  : 'border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab !== 'create' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-3">
            <label htmlFor="org-event-select" className="text-sm font-medium">
              Active Event:
            </label>
            <select
              id="org-event-select"
              value={activeEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              {eventsQuery.data?.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.ticketsSold} sold)
                </option>
              ))}
            </select>
          </div>
          {activeEventId && (
            <a
              href={deliveryApi.exportCsvUrl(activeEventId)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Download className="h-4 w-4" /> Export CSV
            </a>
          )}
        </div>
      )}

      {tab === 'overview' && analyticsQuery.data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Tickets Sold</div>
              <div className="mt-1 text-2xl font-bold" data-testid="analytics-sold">
                {analyticsQuery.data.ticketsSold}
              </div>
              <div className="text-xs text-zinc-400">
                of {analyticsQuery.data.totalCapacity} total capacity
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Gross Revenue</div>
              <div className="mt-1 text-2xl font-bold">
                {formatInr(analyticsQuery.data.grossRevenueMinor)}
              </div>
              <div className="text-xs text-zinc-400">
                Net est. {formatInr(analyticsQuery.data.netRevenueMinor)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Active Holds</div>
              <div className="mt-1 text-2xl font-bold">{analyticsQuery.data.activeHolds}</div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs text-zinc-500">Checked In</div>
              <div className="mt-1 text-2xl font-bold">{analyticsQuery.data.checkedInCount}</div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-sm font-semibold">Section Sales Breakdown</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsQuery.data.sections}>
                    <XAxis dataKey="sectionName" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="soldSeats" fill="#e11d48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <CalendarPlus className="h-4 w-4 text-rose-600" /> Schedule Showtime
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-zinc-500">Venue</label>
                  <select
                    value={venueId || venuesQuery.data?.[0]?.id || ''}
                    onChange={(e) => setVenueId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    {venuesQuery.data?.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} — {v.cityName} ({v.totalCapacity} cap)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-zinc-500">Start Time</label>
                    <input
                      type="datetime-local"
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-zinc-500">Base Price (INR)</label>
                    <input
                      type="number"
                      min={100}
                      value={basePriceInr}
                      onChange={(e) => setBasePriceInr(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!activeEventId || createShowtimeMutation.isPending}
                  onClick={() => createShowtimeMutation.mutate()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" /> Add Showtime
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'create' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createEventMutation.mutate();
          }}
          className="max-w-2xl space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">Create New Event</h2>
          <div>
            <label className="text-xs font-medium text-zinc-500">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sunburn Arena Mumbai 2026"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="text-xs font-medium text-zinc-500">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="CONCERTS">CONCERTS</option>
                <option value="COMEDY">COMEDY</option>
                <option value="SPORTS">SPORTS</option>
                <option value="THEATRE">THEATRE</option>
                <option value="WORKSHOPS">WORKSHOPS</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500">Genre</label>
              <input
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500">Language</label>
              <input
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500">Duration (mins)</label>
              <input
                type="number"
                min={15}
                value={durationMins}
                onChange={(e) => setDurationMins(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={highDemand}
              onChange={(e) => setHighDemand(e.target.checked)}
            />
            Enable Virtual Waiting Room (High-Demand Drop)
          </label>
          <button
            type="submit"
            disabled={createEventMutation.isPending}
            className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Publish Event
          </button>
        </form>
      )}

      {tab === 'presales' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="h-4 w-4 text-rose-600" /> Add Presale Stage
            </h2>
            <input
              value={presaleName}
              onChange={(e) => setPresaleName(e.target.value)}
              placeholder="Stage name"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={presaleCode}
                onChange={(e) => setPresaleCode(e.target.value)}
                placeholder="Access code"
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm uppercase dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="number"
                min={1}
                value={presaleLimit}
                onChange={(e) => setPresaleLimit(Number(e.target.value))}
                placeholder="Ticket limit"
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <button
              type="button"
              disabled={!activeEventId || createPresaleMutation.isPending}
              onClick={() => createPresaleMutation.mutate()}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Create Presale Stage
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-sm font-semibold">Configured Stages</h2>
            {presalesQuery.data?.length === 0 && (
              <p className="text-sm text-zinc-500">No presale stages configured yet.</p>
            )}
            {presalesQuery.data?.map((st) => (
              <div
                key={st.id}
                className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800"
              >
                <div className="font-semibold">{st.name}</div>
                <div className="text-xs text-zinc-500">
                  Limit: {st.ticketLimitOverride ?? 'Default'} • Codes:{' '}
                  {st.codes.map((c) => `${c.code} (${c.usesCount}/${c.maxUses})`).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'staff' && (
        <div className="max-w-2xl space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <UserPlus className="h-4 w-4 text-rose-600" /> Assign Gate Scanner Staff
          </h2>
          <div className="flex gap-2">
            <input
              type="email"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              placeholder="scanner@showpass.dev"
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="button"
              disabled={!activeEventId || assignStaffMutation.isPending}
              onClick={() => assignStaffMutation.mutate()}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Assign Scanner
            </button>
          </div>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {staffQuery.data?.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-medium">{s.fullName}</div>
                  <div className="text-xs text-zinc-500">
                    {s.email} • {s.staffRole}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeStaffMutation.mutate(s.userId)}
                  className="text-zinc-400 hover:text-rose-600"
                  title="Remove staff"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
