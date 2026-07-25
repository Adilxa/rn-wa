export { DEMO_ACCOUNTS, displayNameFromPhone, lookupDirectory } from './model/directory';
export {
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  type Permission,
} from './model/permissions';
export {
  isAtLeast,
  isRole,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  ROLE_RANK,
  ROLES,
  type Role,
} from './model/roles';
export {
  createSession,
  isSessionExpired,
  refreshSession,
  SESSION_TTL_MS,
  sessionTimeLeftMs,
} from './model/session';
export {
  resolveSessionStatus,
  sessionActions,
  SESSION_STORAGE_KEY,
  useSessionStore,
  type SessionStore,
} from './model/session-store';
export {
  useCurrentRole,
  useCurrentUser,
  useHasAllPermissions,
  useHasAnyPermission,
  useHasPermission,
  useIsAtLeast,
  useIsAuthenticated,
  useIsSessionReady,
  useSessionExpiresAt,
  useSessionStatus,
} from './model/selectors';
export { type Session, type SessionStatus, type User } from './model/types';
export { RoleBadge } from './ui/role-badge';
