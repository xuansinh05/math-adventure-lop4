import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { WelcomePage } from '../features/auth/WelcomePage';
import { TeacherComingSoonPage } from '../features/teacher/TeacherComingSoonPage';
import { NotFoundPage } from './NotFoundPage';
import { RequireStudent } from './RequireStudent';
import { StudentLayout } from './StudentLayout';

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/ui',
        lazy: async () => ({ Component: (await import('../dev/UiShowcasePage')).UiShowcasePage }),
      },
    ]
  : [];

export const router = createBrowserRouter([
  { path: '/', Component: WelcomePage },
  { path: '/giao-vien/*', Component: TeacherComingSoonPage },
  {
    Component: RequireStudent,
    children: [
      {
        Component: StudentLayout,
        children: [
          { path: '/ban-do', lazy: async () => ({ Component: (await import('../features/map/MapPage')).MapPage }) },
          { path: '/trang-chu', lazy: async () => ({ Component: (await import('../features/home/HomePage')).HomePage }) },
          {
            path: '/on-luyen',
            lazy: async () => ({ Component: (await import('../features/review/ReviewPage')).ReviewPage }),
          },
          {
            path: '/thanh-tich',
            lazy: async () => ({
              Component: (await import('../features/achievements/AchievementsPage')).AchievementsPage,
            }),
          },
          {
            path: '/huong-dan',
            lazy: async () => ({ Component: (await import('../features/guide/GuidePage')).GuidePage }),
          },
          {
            path: '/chang/:id',
            lazy: async () => ({ Component: (await import('../features/stage/StageIntroPage')).StageIntroPage }),
          },
          {
            path: '/chang/:id/lam-bai',
            lazy: async () => ({ Component: (await import('../features/stage/QuizPage')).QuizPage }),
          },
          {
            path: '/chang/:id/ket-qua',
            lazy: async () => ({ Component: (await import('../features/stage/ResultPage')).ResultPage }),
          },
        ],
      },
    ],
  },
  { path: '/dang-nhap', element: <Navigate to="/" replace /> },
  ...devRoutes,
  { path: '*', Component: NotFoundPage },
]);
