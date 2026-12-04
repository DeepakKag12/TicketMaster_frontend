import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OrganizerPage } from '@/pages/OrganizerPage';
import { ScannerPage } from '@/pages/ScannerPage';
import { AdminPage } from '@/pages/AdminPage';
import { useAuthStore } from '@/stores/auth-store';

function renderWithQuery(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('Phase 5 RBAC pages', () => {
  it('blocks unauthenticated users from Organizer, Scanner, and Admin pages', () => {
    useAuthStore.getState().clearSession();

    const { unmount: u1 } = renderWithQuery(<OrganizerPage />);
    expect(screen.getByText(/Organizer Access Required/i)).toBeInTheDocument();
    u1();

    const { unmount: u2 } = renderWithQuery(<ScannerPage />);
    expect(screen.getByText(/Gate Staff Access Required/i)).toBeInTheDocument();
    u2();

    renderWithQuery(<AdminPage />);
    expect(screen.getByText(/Admin Console Access Required/i)).toBeInTheDocument();
  });

  it('renders Gate Scanner PWA for SCANNER role', () => {
    useAuthStore.getState().setSession('tok', {
      id: 'u1',
      email: 'scanner@showpass.dev',
      fullName: 'Rohan Gate Staff',
      role: 'SCANNER',
      savedCityId: null,
      savedCitySlug: null,
      createdAt: '2026-01-01T00:00:00Z',
    });
    renderWithQuery(<ScannerPage />);
    expect(screen.getByTestId('scanner-heading')).toBeInTheDocument();
    expect(screen.getByTestId('scanner-verify-btn')).toBeInTheDocument();
  });
});
