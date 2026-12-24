import { createBrowserRouter, type RouteObject } from 'react-router';
import { FontCheckPage } from './FontCheckPage';
import { NotFoundPage } from './NotFoundPage';

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/ui',
        lazy: async () => ({ Component: (await import('../dev/UiShowcasePage')).UiShowcasePage }),
      },
    ]
  : [];

export const router = createBrowserRouter([
  { path: '/', Component: FontCheckPage },
  ...devRoutes,
  { path: '*', Component: NotFoundPage },
]);
