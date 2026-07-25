import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { useCurrentUser } from '@/entities/session';
import { PermissionGate } from '@/features/access-control';
import { LogoutButton } from '@/features/logout';
import { ChevronForwardIcon, Icon, PressableScale, Screen, Text } from '@/shared/ui';
import { PermissionMatrix, SessionCard } from '@/widgets/session-card';

export function ProfilePage() {
  const router = useRouter();
  const user = useCurrentUser();

  if (!user) return null;

  return (
    <Screen testID="profile-page">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-10 px-6 pb-36 pt-4"
      >
        <Text className="text-4xl font-bold text-foreground">Профиль</Text>

        <SessionCard user={user} />

        <View className="gap-5">
          <Text className="text-sm text-muted-foreground">Права роли</Text>
          <PermissionMatrix role={user.role} />
        </View>

        <PermissionGate permissions={['account.manage']}>
          <PressableScale
            testID="open-admin"
            onPress={() => router.push('/admin')}
            className="h-14 flex-row items-center justify-between gap-4 rounded-2xl bg-card px-4"
          >
            <Text className="text-lg text-foreground">WhatsApp-аккаунты</Text>
            <Icon as={ChevronForwardIcon} className="h-5 w-5 text-muted-foreground" />
          </PressableScale>
        </PermissionGate>

        <LogoutButton />
      </ScrollView>
    </Screen>
  );
}
