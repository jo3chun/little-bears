import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useProfiles } from '../../hooks/useProfiles';

export function RequireProfile({ children }: { children: ReactNode }) {
  const { active } = useProfiles();
  if (!active) return <Navigate to="/profiles" replace />;
  return <>{children}</>;
}
