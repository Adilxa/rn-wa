import { View } from 'react-native';

import { hasPermission, PERMISSIONS, type Permission, type Role } from '@/entities/session';
import { Text } from '@/shared/ui';

const PERMISSION_LABELS: Record<Permission, string> = {
  'campaign.read': 'Просмотр рассылок',
  'campaign.archive': 'Архив рассылок',
  'campaign.send': 'Отправка сообщений',
  'analytics.read': 'Аналитика',
  'account.read': 'Просмотр аккаунтов',
  'account.manage': 'Управление аккаунтами',
};

type PermissionMatrixProps = {
  role: Role;
};

export function PermissionMatrix({ role }: PermissionMatrixProps) {
  return (
    <View testID="permission-matrix" className="gap-4">
      {PERMISSIONS.map((permission) => {
        const allowed = hasPermission(role, permission);
        return (
          <View key={permission} className="flex-row items-center justify-between gap-4">
            <Text
              className={`flex-1 text-base ${allowed ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {PERMISSION_LABELS[permission]}
            </Text>
            <Text className={`text-base ${allowed ? 'text-primary' : 'text-muted-foreground'}`}>
              {allowed ? 'да' : 'нет'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
