import { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useCities } from '@/features/catalog/hooks/use-catalog';
import { useAuthActions } from '@/features/auth/hooks/use-auth';
import { useAuthStore } from '@/stores/auth-store';
import { useCityStore } from '@/stores/city-store';

export function CityPickerModal() {
  const { citySlug, cityModalOpen, selectCity, closeCityModal } = useCityStore();
  const user = useAuthStore((s) => s.user);
  const { updateProfileMutation } = useAuthActions();
  const citiesQuery = useCities();
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const list = citiesQuery.data ?? [];
    if (!q) return list;
    return list.filter(
      (c) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q),
    );
  }, [citiesQuery.data, filter]);

  const handleSelect = (id: string, slug: string, name: string) => {
    selectCity(slug, name);
    if (user) {
      updateProfileMutation.mutate({
        fullName: user.fullName,
        phone: user.phone ?? null,
        savedCityId: id,
      });
    }
  };

  return (
    <Modal
      open={cityModalOpen}
      onClose={closeCityModal}
      title="Pick your city"
      description="Personalize shows, stadiums, and weekend schedules near you"
      className="w-[min(94vw,640px)]"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search city or state (e.g. Mumbai, Bengaluru)..."
            aria-label="Filter cities"
            className="pl-9"
          />
        </div>

        {citiesQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {filtered.map((city) => {
              const active = city.slug === citySlug;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => handleSelect(city.id, city.slug, city.name)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-3 text-left transition-colors ${
                    active
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface hover:bg-surface-muted'
                  }`}
                >
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{city.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{city.state}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
