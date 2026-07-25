import { View } from 'react-native';

import { RoleBadge, type User } from '@/entities/session';
import { formatPhone } from '@/shared/lib';
import { Text } from '@/shared/ui';

type SessionCardProps = {
  user: User;
};

export function SessionCard({ user }: SessionCardProps) {
  return (
    <View testID="session-card" className="gap-3">
      <Text className="text-2xl font-semibold text-foreground">{user.name}</Text>
      <Text className="text-base text-muted-foreground">{formatPhone(user.phone)}</Text>
      <RoleBadge role={user.role} testID="profile-role-badge" />
    </View>
  );
}
