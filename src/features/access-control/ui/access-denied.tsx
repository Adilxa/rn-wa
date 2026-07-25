import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { ROLE_LABELS, useCurrentRole } from '@/entities/session';
import { Button, ButtonText, Screen, Text } from '@/shared/ui';

type AccessDeniedProps = {
  title?: string;
  description?: string;
};

export function AccessDenied({
  title = 'Нет доступа',
  description = 'Раздел доступен пользователям с более высокими правами.',
}: AccessDeniedProps) {
  const router = useRouter();
  const role = useCurrentRole();

  return (
    <Screen testID="access-denied" edges={['top', 'bottom']}>
      <View className="flex-1 items-center justify-center gap-4 px-8">
        <Text className="text-center text-3xl font-bold text-foreground">{title}</Text>
        <Text className="text-center text-base text-muted-foreground">{description}</Text>
        {role ? (
          <Text className="text-center text-base text-muted-foreground">
            Текущая роль: {ROLE_LABELS[role]}
          </Text>
        ) : null}

        <Button
          variant="outline"
          size="lg"
          className="mt-4 h-12 rounded-2xl border-0 bg-card"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        >
          <ButtonText className="text-base text-foreground">Назад</ButtonText>
        </Button>
      </View>
    </Screen>
  );
}
