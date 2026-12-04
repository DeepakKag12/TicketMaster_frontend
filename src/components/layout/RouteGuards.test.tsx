import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { ProtectedRoute, RoleGuard } from './RouteGuards';

describe('RouteGuards', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      user: null,
      isHydrating: false,
    });
  });

  it('shows Sign in required when ProtectedRoute is visited while signed out', () => {
    render(
      <MemoryRouter initialEntries={['/favorites']}>
        <ProtectedRoute>
          <div>Secret Favorites</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Sign in required')).toBeInTheDocument();
    expect(screen.queryByText('Secret Favorites')).not.toBeInTheDocument();
  });

  it('shows Access Restricted (403) when a USER accesses an ADMIN route', () => {
    useAuthStore.setState({
      accessToken: 'tok',
      isHydrating: false,
      user: {
        id: 'u-1',
        fullName: 'Fan User',
        email: 'user@showpass.dev',
        role: 'USER',
        createdAt: '2026-01-01T00:00:00Z',
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <RoleGuard allowedRoles={['ADMIN']}>
          <div>Admin Secret Area</div>
        </RoleGuard>
      </MemoryRouter>,
    );

    expect(screen.getByText('Access Restricted (403)')).toBeInTheDocument();
    expect(screen.queryByText('Admin Secret Area')).not.toBeInTheDocument();
  });

  it('renders protected content when role matches allowedRoles', () => {
    useAuthStore.setState({
      accessToken: 'tok',
      isHydrating: false,
      user: {
        id: 'a-1',
        fullName: 'Admin User',
        email: 'admin@showpass.dev',
        role: 'ADMIN',
        createdAt: '2026-01-01T00:00:00Z',
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <RoleGuard allowedRoles={['ADMIN']}>
          <div>Admin Secret Area</div>
        </RoleGuard>
      </MemoryRouter>,
    );

    expect(screen.getByText('Admin Secret Area')).toBeInTheDocument();
  });
});
