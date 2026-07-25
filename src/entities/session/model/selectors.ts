import { hasAllPermissions, hasAnyPermission, hasPermission, type Permission } from './permissions';
import { isAtLeast, type Role } from './roles';
import { resolveSessionStatus, useSessionStore } from './session-store';
import { type SessionStatus, type User } from './types';

export function useSessionStatus(): SessionStatus {
  return useSessionStore(resolveSessionStatus);
}

export function useIsAuthenticated(): boolean {
  return useSessionStore((state) => resolveSessionStatus(state) === 'authenticated');
}

export function useIsSessionReady(): boolean {
  return useSessionStore((state) => state.hydrated);
}

export function useCurrentUser(): User | null {
  return useSessionStore((state) =>
    resolveSessionStatus(state) === 'authenticated' ? (state.session?.user ?? null) : null,
  );
}

export function useCurrentRole(): Role | null {
  return useSessionStore((state) =>
    resolveSessionStatus(state) === 'authenticated' ? (state.session?.user.role ?? null) : null,
  );
}

export function useHasPermission(permission: Permission): boolean {
  const role = useCurrentRole();
  return hasPermission(role, permission);
}

export function useHasAnyPermission(permissions: readonly Permission[]): boolean {
  const role = useCurrentRole();
  return hasAnyPermission(role, permissions);
}

export function useHasAllPermissions(permissions: readonly Permission[]): boolean {
  const role = useCurrentRole();
  return hasAllPermissions(role, permissions);
}

export function useIsAtLeast(minimum: Role): boolean {
  const role = useCurrentRole();
  return isAtLeast(role, minimum);
}

export function useSessionExpiresAt(): string | null {
  return useSessionStore((state) => state.session?.expiresAt ?? null);
}
