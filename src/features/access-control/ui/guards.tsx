import { Redirect } from 'expo-router';
import { type ReactElement, type ReactNode } from 'react';

import {
  useHasAllPermissions,
  useIsAtLeast,
  useIsAuthenticated,
  useIsSessionReady,
  type Permission,
  type Role,
} from '@/entities/session';

import { AccessDenied } from './access-denied';
import { SessionSplash } from './session-splash';

type GuardProps = {
  children: ReactNode;
};

export function RequireAuth({ children }: GuardProps): ReactElement {
  const isReady = useIsSessionReady();
  const isAuthenticated = useIsAuthenticated();

  if (!isReady) return <SessionSplash />;
  if (!isAuthenticated) return <Redirect href="/sign-in" />;

  return <>{children}</>;
}

export function RequireGuest({ children }: GuardProps): ReactElement {
  const isReady = useIsSessionReady();
  const isAuthenticated = useIsAuthenticated();

  if (!isReady) return <SessionSplash />;
  if (isAuthenticated) return <Redirect href="/(protected)/(tabs)" />;

  return <>{children}</>;
}

type RequirePermissionProps = GuardProps & {
  permissions: readonly Permission[];
  title?: string;
  description?: string;
};

export function RequirePermission({
  permissions,
  children,
  title,
  description,
}: RequirePermissionProps): ReactElement {
  const allowed = useHasAllPermissions(permissions);

  if (!allowed) return <AccessDenied title={title} description={description} />;

  return <>{children}</>;
}

type RequireRoleProps = GuardProps & {
  minimum: Role;
  title?: string;
  description?: string;
};

export function RequireRole({
  minimum,
  children,
  title,
  description,
}: RequireRoleProps): ReactElement {
  const allowed = useIsAtLeast(minimum);

  if (!allowed) return <AccessDenied title={title} description={description} />;

  return <>{children}</>;
}
