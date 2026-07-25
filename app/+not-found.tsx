import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { Screen, Text } from '@/shared/ui';

export default function NotFoundRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Страница не найдена' }} />
      <Screen edges={['top', 'bottom']} testID="not-found-page">
        <View className="flex-1 items-center justify-center gap-3 px-8">
          <Text className="text-xl font-semibold text-foreground">Страница не найдена</Text>
          <Text className="text-center text-sm text-muted-foreground">
            Проверьте ссылку или вернитесь к списку рассылок.
          </Text>
          <Link href="/" className="pt-2 text-sm font-medium text-primary">
            К рассылкам
          </Link>
        </View>
      </Screen>
    </>
  );
}
