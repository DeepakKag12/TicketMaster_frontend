import { apiRequest } from '@/lib/api-client';
import { env } from '@/lib/env';

export interface OrganizerProfile {
  userId: string;
  displayName: string;
  supportEmail: string;
  gstin: string | null;
  verificationStatus: string;
}

export interface OrganizerVenueView {
  id: string;
  cityId: string;
  cityName: string;
  name: string;
  slug: string;
  address: string;
  totalCapacity: number;
  sectionCount: number;
}

export interface OrganizerEventSummary {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  moderationStatus: string;
  highDemand: boolean;
  onSaleAt: string | null;
  showtimeCount: number;
  ticketsSold: number;
  grossRevenueMinor: number;
}

export interface EventAnalytics {
  eventId: string;
  eventTitle: string;
  totalCapacity: number;
  ticketsSold: number;
  activeHolds: number;
  checkedInCount: number;
  grossRevenueMinor: number;
  netRevenueMinor: number;
  showtimes: {
    showtimeId: string;
    startsAt: string;
    venueName: string;
    totalSeats: number;
    soldSeats: number;
    heldSeats: number;
    checkedInCount: number;
    grossRevenueMinor: number;
  }[];
  sections: {
    sectionName: string;
    kind: string;
    totalSeats: number;
    soldSeats: number;
    revenueMinor: number;
  }[];
}

export interface PresaleStage {
  id: string;
  eventId: string;
  name: string;
  stageType: string;
  startsAt: string;
  endsAt: string;
  ticketLimitOverride: number | null;
  sortOrder: number;
  codes: {
    id: string;
    code: string;
    maxUses: number;
    usesCount: number;
    perUserLimit: number;
  }[];
}

export interface EventSaleStatus {
  eventId: string;
  state: 'UPCOMING' | 'PRESALE_ACTIVE' | 'GENERAL_ON_SALE' | 'ENDED';
  onSaleAt: string | null;
  nextWindowStartsAt: string | null;
  activePresaleName: string | null;
  presaleCodeRequired: boolean;
  activeTicketLimit: number | null;
}

export interface EventStaffAssignment {
  id: string;
  eventId: string;
  userId: string;
  email: string;
  fullName: string;
  staffRole: string;
  createdAt: string;
}

export interface GateVerifyResult {
  status: 'VALID' | 'ALREADY_USED' | 'INVALID' | 'EXPIRED' | 'CANCELLED' | 'WRONG_SHOWTIME';
  ticketId: string | null;
  ticketCode: string | null;
  sectionName: string | null;
  rowLabel: string | null;
  seatNumber: string | null;
  attendeeName: string | null;
  checkedInAt: string | null;
  message: string;
}

export interface GateManifestTicket {
  ticketId: string;
  ticketCode: string;
  showtimeId: string;
  qrSecret: string;
  sectionName: string;
  rowLabel: string | null;
  seatNumber: string | null;
  attendeeName: string;
  status: string;
}

export interface GateManifest {
  eventId: string;
  eventTitle: string;
  generatedAt: string;
  manifestSignature: string;
  tickets: GateManifestTicket[];
}

export interface AdminOverview {
  totalUsers: number;
  totalOrganizers: number;
  pendingOrganizers: number;
  totalEvents: number;
  suspendedEvents: number;
  totalOrders: number;
  grossGmvMinor: number;
  totalAuditLogs: number;
}

export interface AdminOrganizerRow {
  userId: string;
  fullName: string;
  email: string;
  displayName: string;
  supportEmail: string;
  gstin: string | null;
  verificationStatus: string;
  eventCount: number;
  createdAt: string;
}

export interface AdminEventRow {
  id: string;
  slug: string;
  title: string;
  organizerEmail: string;
  category: string;
  status: string;
  moderationStatus: string;
  createdAt: string;
}

export interface AuditLogRow {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadataJson: string;
  ipAddress: string | null;
  createdAt: string;
}

export const deliveryApi = {
  // Organizer Studio
  getProfile: () => apiRequest<OrganizerProfile>('/organizer/profile'),
  updateProfile: (body: { displayName: string; supportEmail: string; gstin?: string }) =>
    apiRequest<OrganizerProfile>('/organizer/profile', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  listVenues: () => apiRequest<OrganizerVenueView[]>('/organizer/venues'),
  listEvents: () => apiRequest<OrganizerEventSummary[]>('/organizer/events'),
  createEvent: (body: {
    title: string;
    description: string;
    category: string;
    genre: string;
    language: string;
    durationMins: number;
    posterUrl?: string;
    highDemand: boolean;
    ticketLimitPerOrder: number;
    onSaleAt?: string;
  }) =>
    apiRequest<{ id: string }>('/organizer/events', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  createShowtime: (
    eventId: string,
    body: { venueId: string; startsAt: string; basePriceMinor: number },
  ) =>
    apiRequest<{ id: string }>(`/organizer/events/${eventId}/showtimes`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getAnalytics: (eventId: string) =>
    apiRequest<EventAnalytics>(`/organizer/events/${eventId}/analytics`),
  exportCsvUrl: (eventId: string) =>
    `${env.VITE_API_BASE_URL}/organizer/events/${eventId}/export.csv`,
  listPresales: (eventId: string) =>
    apiRequest<PresaleStage[]>(`/organizer/events/${eventId}/presales`),
  createPresale: (
    eventId: string,
    body: {
      name: string;
      stageType: string;
      startsAt: string;
      endsAt: string;
      ticketLimitOverride?: number | null;
      codes: string[];
      maxUsesPerCode: number;
      perUserLimit: number;
    },
  ) =>
    apiRequest<PresaleStage>(`/organizer/events/${eventId}/presales`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  listStaff: (eventId: string) =>
    apiRequest<EventStaffAssignment[]>(`/organizer/events/${eventId}/staff`),
  assignStaff: (eventId: string, body: { email: string; staffRole: string }) =>
    apiRequest<EventStaffAssignment>(`/organizer/events/${eventId}/staff`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  removeStaff: (eventId: string, userId: string) =>
    apiRequest<void>(`/organizer/events/${eventId}/staff/${userId}`, { method: 'DELETE' }),

  // Presale public
  getSaleStatus: (eventId: string) => apiRequest<EventSaleStatus>(`/events/${eventId}/sale-status`),
  validatePresaleCode: (eventId: string, code: string) =>
    apiRequest<{
      valid: boolean;
      stageName: string | null;
      ticketLimitOverride: number | null;
      message: string;
    }>(`/events/${eventId}/presale/validate`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  // Gate Scanner
  verifyGateScan: (body: {
    showtimeId: string;
    qrPayload: string;
    clientScanId?: string;
    manualCodeFallback?: boolean;
  }) =>
    apiRequest<GateVerifyResult>('/gate/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getGateManifest: (eventId: string) =>
    apiRequest<GateManifest>(`/gate/events/${eventId}/manifest`),
  syncGateScans: (
    scans: { clientScanId: string; showtimeId: string; qrPayload: string; scannedAt: string }[],
  ) =>
    apiRequest<{ clientScanId: string; status: string; message: string }[]>('/gate/sync', {
      method: 'POST',
      body: JSON.stringify(scans),
    }),

  // Admin Console
  getAdminOverview: () => apiRequest<AdminOverview>('/admin/overview'),
  listAdminOrganizers: () => apiRequest<AdminOrganizerRow[]>('/admin/organizers'),
  updateOrganizerStatus: (userId: string, status: string) =>
    apiRequest<void>(`/admin/organizers/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  listAdminEvents: () => apiRequest<AdminEventRow[]>('/admin/events'),
  updateEventModeration: (eventId: string, status: string) =>
    apiRequest<void>(`/admin/events/${eventId}/moderation`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  listAuditLogs: (action?: string) =>
    apiRequest<AuditLogRow[]>(
      `/admin/audit-logs${action ? `?action=${encodeURIComponent(action)}` : ''}`,
    ),
};
