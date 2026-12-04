import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AccountPage } from '@/pages/AccountPage';
import { AdminPage } from '@/pages/AdminPage';
import { AttractionDetailPage } from '@/pages/AttractionDetailPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { DevUiPage } from '@/pages/DevUiPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { ExplorePage } from '@/pages/ExplorePage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { HomePage } from '@/pages/HomePage';
import { MyTicketsPage } from '@/pages/MyTicketsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
import { OrganizerPage } from '@/pages/OrganizerPage';
import { ResaleMarketplacePage } from '@/pages/ResaleMarketplacePage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { ScannerPage } from '@/pages/ScannerPage';
import { ShowtimeSeatsPage } from '@/pages/ShowtimeSeatsPage';
import { TransferAcceptPage } from '@/pages/TransferAcceptPage';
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
      { path: '/checkout/:holdToken', element: <CheckoutPage /> },
      { path: '/orders/:orderId/confirmation', element: <OrderConfirmationPage /> },
      { path: '/my-tickets', element: <MyTicketsPage /> },
      { path: '/transfers/:token', element: <TransferAcceptPage /> },
      { path: '/organizer', element: <OrganizerPage /> },
      { path: '/scanner', element: <ScannerPage /> },
      { path: '/admin', element: <AdminPage /> },
      { path: '/resale', element: <ResaleMarketplacePage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/dev/ui', element: <DevUiPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
