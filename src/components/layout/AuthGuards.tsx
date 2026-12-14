import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useErpStore } from '@/store/useErpStore';

export function RequireAuth({ children }: { children: ReactNode }) {
  const currentUserId = useErpStore((state) => state.currentUserId);
  const location = useLocation();
  if (!currentUserId) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const user = useErpStore((state) =>
    state.users.find((candidate) => candidate.id === state.currentUserId),
  );
  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
