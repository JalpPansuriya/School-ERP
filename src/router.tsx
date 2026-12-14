import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { RequireAdmin, RequireAuth } from '@/components/layout/AuthGuards';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Students from '@/pages/Students';
import Attendance from '@/pages/Attendance';
import HomeworkMarks from '@/pages/HomeworkMarks';
import SendMessage from '@/pages/SendMessage';
import MessageHistory from '@/pages/MessageHistory';
import MessagePreview from '@/pages/MessagePreview';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import NotFound from '@/pages/NotFound';

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'students', element: <Students /> },
      { path: 'attendance', element: <Attendance /> },
      { path: 'homework', element: <HomeworkMarks /> },
      { path: 'messages/send', element: <SendMessage /> },
      { path: 'messages', element: <MessageHistory /> },
      { path: 'messages/preview/:studentId', element: <MessagePreview /> },
      { path: 'reports', element: <Reports /> },
      {
        path: 'settings',
        element: (
          <RequireAdmin>
            <Settings />

          </RequireAdmin>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
