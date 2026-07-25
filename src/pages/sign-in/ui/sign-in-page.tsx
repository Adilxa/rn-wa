import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { OtpForm, PhoneForm, useAuthStore } from '@/features/auth-by-phone';
import { Screen, Text } from '@/shared/ui';

export function SignInPage() {
  const router = useRouter();
  const challenge = useAuthStore((state) => state.challenge);
  const reset = useAuthStore((state) => state.reset);

  return (
    <Screen scrollable avoidKeyboard testID="sign-in-page">
      <View className="flex-1 gap-10 px-6 pb-12 pt-16">
        <View className="gap-3">
          <Text className="text-4xl font-bold text-foreground">
            {challenge ? 'Код из WhatsApp' : 'Вход'}
          </Text>
          <Text className="text-base text-muted-foreground">
            {challenge
              ? 'Введите шесть цифр из сообщения'
              : 'Отправим код подтверждения в WhatsApp'}
          </Text>
        </View>

        {challenge ? (
          <OtpForm onVerified={() => router.replace('/(protected)/(tabs)')} onChangePhone={reset} />
        ) : (
          <PhoneForm />
        )}
      </View>
    </Screen>
  );
}
