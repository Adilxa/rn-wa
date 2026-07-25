import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountCard, useWhatsappAccountsQuery } from '@/entities/whatsapp-account';
import { ConnectAccountActions } from '@/features/connect-account';
import { isWhatsappConfigured } from '@/shared/config';
import {
  ArrowLeftIcon,
  EmptyState,
  ErrorState,
  Icon,
  InboxIcon,
  PressableScale,
  Screen,
  Skeleton,
  Text,
} from '@/shared/ui';

export function AdminAccountsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const query = useWhatsappAccountsQuery(isWhatsappConfigured);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(protected)/(tabs)/profile');
    }
  };

  return (
    <Screen edges={['top']} testID="admin-accounts-page">
      <View className="px-6 pb-2 pt-2">
        <PressableScale
          testID="detail-header-back"
          accessibilityRole="button"
          accessibilityLabel="Назад"
          onPress={goBack}
          scaleTo={0.92}
          className="h-12 w-12 items-center justify-center rounded-full bg-card"
        >
          <Icon as={ArrowLeftIcon} className="h-6 w-6 text-foreground" />
        </PressableScale>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isLoading}
            onRefresh={() => void query.refetch()}
            tintColor="#25D366"
          />
        }
      >
        <View className="gap-6 px-6 pt-4">
          <Text className="text-4xl font-bold text-foreground">Аккаунты</Text>

          {!isWhatsappConfigured ? (
            <Text className="text-base text-warning">
              Задайте EXPO_PUBLIC_WHATSAPP_ACCOUNT_ID в .env
            </Text>
          ) : query.isLoading ? (
            <View className="gap-3" testID="admin-skeleton">
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-44 w-full rounded-2xl" />
            </View>
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : (query.data?.length ?? 0) === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title="Аккаунтов нет"
              description="Создайте аккаунт через POST /api/accounts"
            />
          ) : (
            query.data?.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                footer={<ConnectAccountActions account={account} />}
              />
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
