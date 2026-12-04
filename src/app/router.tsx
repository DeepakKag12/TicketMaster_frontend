import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { LandingPlaceholderPage } from '@/pages/LandingPlaceholderPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPlaceholderPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
