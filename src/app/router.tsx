import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AccountPage } from '@/pages/AccountPage';
import { AdminPlaceholderPage } from '@/pages/AdminPlaceholderPage';
import { AttractionDetailPage } from '@/pages/AttractionDetailPage';
import { DevUiPage } from '@/pages/DevUiPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { ExplorePage } from '@/pages/ExplorePage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OrganizerPlaceholderPage } from '@/pages/OrganizerPlaceholderPage';
import { ResalePlaceholderPage } from '@/pages/ResalePlaceholderPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { ShowtimeSeatsPage } from '@/pages/ShowtimeSeatsPage';
import { VenueDetailPage } from '@/pages/VenueDetailPage';
import { WaitingRoomPage } from '@/pages/WaitingRoomPage';

function RootLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/events/:slug', element: <EventDetailPage /> },
      { path: '/attractions/:slug', element: <AttractionDetailPage /> },
      { path: '/venues/:slug', element: <VenueDetailPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
      { path: '/account', element: <AccountPage /> },
      { path: '/showtimes/:showtimeId/queue', element: <WaitingRoomPage /> },
      { path: '/showtimes/:showtimeId/seats', element: <ShowtimeSeatsPage /> },
      { path: '/organizer', element: <OrganizerPlaceholderPage /> },
      { path: '/admin', element: <AdminPlaceholderPage /> },
      { path: '/resale', element: <ResalePlaceholderPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/dev/ui', element: <DevUiPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
