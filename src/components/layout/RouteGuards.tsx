import type { ReactNode } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import type { UserProfile } from '@/stores/auth-store';
import { useAuthStore } from '@/stores/auth-store';

type Role = UserProfile['role'];

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isHydrating, openAuthModal } = useAuthStore();
  const location = useLocation();

  if (isHydrating) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <div className="h-40 animate-pulse rounded-card bg-surface-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          icon={<Lock className="h-6 w-6 text-primary" aria-hidden="true" />}
          title="Sign in required"
          description={`Sign in to continue to ${location.pathname}. You will stay right on this page.`}
          action={
            <>
              <Button type="button" onClick={() => openAuthModal('login', 'Sign in to continue')}>
                Sign In
              </Button>
              <Button asChild variant="outline">
                <Link to="/">Back to Home</Link>
              </Button>
            </>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: ReactNode;
}) {
  const user = useAuthStore((s) => s.user);

  return (
    <ProtectedRoute>
      {user && !allowedRoles.includes(user.role) ? (
        <div className="mx-auto max-w-lg px-4 py-16">
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6 text-danger" aria-hidden="true" />}
            title="Access Restricted (403)"
            description={`Your account (${user.role}) does not have permission to open this workspace.`}
            action={
              <Button asChild variant="outline">
                <Link to="/">Return to Fan Discovery</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>{children}</>
      )}
    </ProtectedRoute>
  );
}
