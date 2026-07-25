import { type Role } from './roles';

export const PERMISSIONS = [
  'campaign.read',
  'campaign.archive',
  'campaign.send',
  'analytics.read',
  'account.read',
  'account.manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  viewer: ['campaign.read'],
  manager: ['campaign.read', 'campaign.archive', 'campaign.send', 'analytics.read', 'account.read'],
  admin: [
    'campaign.read',
    'campaign.archive',
    'campaign.send',
    'analytics.read',
    'account.read',
    'account.manage',
  ],
};

export function hasPermission(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(
  role: Role | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(
  role: Role | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}
