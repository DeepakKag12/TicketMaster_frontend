import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { usePageMeta } from '@/lib/use-page-meta';

export function NotFoundPage() {
  usePageMeta({ title: 'Page Not Found' });

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <EmptyState
        icon={<Compass className="h-6 w-6 text-primary" aria-hidden="true" />}
        title="Page not found (404)"
        description="That URL does not exist on ShowTime. Head back to live discovery or browse all cities."
        action={
          <>
            <Button asChild>
              <Link to="/">Home Feed</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/explore">Explore Events</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
