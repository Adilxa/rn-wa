import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Alert as RNAlert } from 'react-native';

import { sessionActions } from '@/entities/session';
import { haptics } from '@/shared/lib';
import { PressableScale, Text } from '@/shared/ui';

export function LogoutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const confirm = () => {
    RNAlert.alert('Выйти из аккаунта?', 'Сессия будет удалена с этого устройства.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Выйти',
        style: 'destructive',
        onPress: () => {
          haptics.warning();
          sessionActions.signOut();
          queryClient.clear();
          router.replace('/sign-in');
        },
      },
    ]);
  };

  return (
    <PressableScale
      testID="logout-button"
      accessibilityRole="button"
      onPress={confirm}
      className="py-2"
    >
      <Text className="text-lg text-destructive">Выйти</Text>
    </PressableScale>
  );
}
