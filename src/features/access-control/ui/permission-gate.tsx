import { type ReactElement, type ReactNode } from 'react';

import { useHasAnyPermission, type Permission } from '@/entities/session';

type PermissionGateProps = {
  permissions: readonly Permission[];
  children: ReactNode;
  fallback?: ReactNode;
};

export function PermissionGate({
  permissions,
  children,
  fallback = null,
}: PermissionGateProps): ReactElement | null {
  const allowed = useHasAnyPermission(permissions);
  return <>{allowed ? children : fallback}</>;
}
