import { StatusPill, type StatusTone } from '@/shared/ui';

import { ROLE_LABELS, type Role } from '../model/roles';

const ROLE_TONE: Record<Role, StatusTone> = {
  viewer: 'neutral',
  manager: 'info',
  admin: 'success',
};

type RoleBadgeProps = {
  role: Role;
  testID?: string;
};

export function RoleBadge({ role, testID }: RoleBadgeProps) {
  return <StatusPill testID={testID} label={ROLE_LABELS[role]} tone={ROLE_TONE[role]} />;
}
