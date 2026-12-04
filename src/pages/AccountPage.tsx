import { useEffect, useId, useState, type FormEvent } from 'react';
import { LogOut, Monitor, Moon, Sun, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProtectedRoute } from '@/components/layout/RouteGuards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAuthActions } from '@/features/auth/hooks/use-auth';
import { useCities } from '@/features/catalog/hooks/use-catalog';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { useAuthStore } from '@/stores/auth-store';
import { useCityStore } from '@/stores/city-store';
import { type ThemePreference, useThemeStore } from '@/stores/theme-store';

export function AccountPage() {
  usePageMeta({ title: 'Account Settings' });

  const user = useAuthStore((s) => s.user);
  const { data: cities = [] } = useCities();
  const { updateProfileMutation, logoutAllMutation } = useAuthActions();
  const { preference, setPreference } = useThemeStore();
  const selectCity = useCityStore((s) => s.selectCity);

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [savedCityId, setSavedCityId] = useState(user?.savedCityId ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? '');
      setSavedCityId(user.savedCityId ?? '');
    }
  }, [user]);

  const nameId = useId();
  const phoneId = useId();
  const cityId = useId();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    try {
      const updated = await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        savedCityId: savedCityId || null,
      });
      if (updated.savedCitySlug && updated.savedCityName) {
        selectCity(updated.savedCitySlug, updated.savedCityName);
      }
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Unable to save profile.');
    }
  };

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Account Settings
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your profile details, preferred city, appearance, and active sessions.
            </p>
          </div>
          {user && (
            <Badge variant="accent">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Role: {user.role}
            </Badge>
          )}
        </header>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold">Personal Details</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="border-danger/40 bg-danger/10 rounded-lg border px-3 py-2 text-sm text-red-700 dark:text-red-300"
                >
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={nameId} className="mb-1 block text-xs font-semibold">
                    Full Name
                  </label>
                  <Input
                    id={nameId}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor={phoneId} className="mb-1 block text-xs font-semibold">
                    Mobile Number (Optional)
                  </label>
                  <Input
                    id={phoneId}
                    type="tel"
                    placeholder="+919876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Email</label>
                  <Input value={user?.email ?? ''} disabled />
                </div>
                <div>
                  <label htmlFor={cityId} className="mb-1 block text-xs font-semibold">
                    Home City
                  </label>
                  <Select
                    id={cityId}
                    value={savedCityId}
                    onChange={(e) => setSavedCityId(e.target.value)}
                  >
                    <option value="">All India / Unset</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" isLoading={updateProfileMutation.isPending}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold">Appearance</h2>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(
              [
                { id: 'system', label: 'System Default', icon: Monitor },
                { id: 'light', label: 'Light Mode', icon: Sun },
                { id: 'dark', label: 'Dark Mode', icon: Moon },
              ] as { id: ThemePreference; label: string; icon: typeof Sun }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = preference === opt.id;
              return (
                <Button
                  key={opt.id}
                  type="button"
                  variant={active ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={active}
                  onClick={() => setPreference(opt.id)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {opt.label}
                </Button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold">Security & Role Workspaces</h2>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/organizer">Open Organizer Studio</Link>
                </Button>
              )}
              {user?.role === 'ADMIN' && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/admin">Open Admin Console</Link>
                </Button>
              )}
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              isLoading={logoutAllMutation.isPending}
              onClick={() => logoutAllMutation.mutate()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out All Devices
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
