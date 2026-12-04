import { Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { env } from '@/lib/env';

export function LandingPlaceholderPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2 font-display text-xl font-bold">
            <Ticket className="h-6 w-6 text-indigo-400" aria-hidden="true" />
            <span>{env.VITE_APP_NAME}</span>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
            Default city: {env.VITE_DEFAULT_CITY}
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 py-16">
        <section className="rounded-card border bg-surface p-8 shadow-card">
          <h1 className="font-display text-3xl font-bold tracking-tight">
            ShowPass Foundation Ready
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Checkpoint 1A scaffold active. API endpoint configured at{' '}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
              {env.VITE_API_BASE_URL}
            </code>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="button">Explore Events</Button>
          </div>
        </section>
      </main>
    </div>
  );
}
