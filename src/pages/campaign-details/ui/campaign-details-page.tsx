import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONES,
  CampaignMetrics,
  RecipientRow,
  useCampaignQuery,
} from '@/entities/campaign';
import { PermissionGate } from '@/features/access-control';
import { formatRelativeTime } from '@/shared/lib';
import {
  ArrowLeftIcon,
  Button,
  ButtonText,
  ErrorState,
  Icon,
  PressableScale,
  Screen,
  Skeleton,
  StatusPill,
  Text,
} from '@/shared/ui';

type CampaignDetailsPageProps = {
  campaignId: string;
};

export function CampaignDetailsPage({ campaignId }: CampaignDetailsPageProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const query = useCampaignQuery(campaignId);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(protected)/(tabs)');
    }
  };

  if (query.isError) {
    return (
      <Screen edges={['top', 'bottom']} testID="campaign-details-error">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </Screen>
    );
  }

  const campaign = query.data;

  return (
    <Screen edges={['top']} testID="campaign-details-page">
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
      >
        <View className="gap-8 px-6 pt-4">
          {!campaign ? (
            <View className="gap-4" testID="campaign-details-skeleton">
              <Skeleton className="h-10 w-3/4 rounded-xl" />
              <Skeleton className="h-5 w-1/2 rounded-lg" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </View>
          ) : (
            <>
              <View className="gap-4">
                <Text className="text-4xl font-bold text-foreground">{campaign.name}</Text>
                <StatusPill
                  label={CAMPAIGN_STATUS_LABELS[campaign.status]}
                  tone={CAMPAIGN_STATUS_TONES[campaign.status]}
                />
                <Text className="text-base text-muted-foreground">{campaign.summary}</Text>
                <Text className="text-sm text-muted-foreground">
                  {campaign.ownerName} · {formatRelativeTime(campaign.createdAt)}
                </Text>
              </View>

              <CampaignMetrics campaign={campaign} />

              <View className="gap-3">
                <Text className="text-sm text-muted-foreground">Шаблон</Text>
                <Text className="text-base text-foreground">{campaign.template}</Text>
              </View>

              <PermissionGate permissions={['campaign.send']}>
                <Button
                  testID="open-send-screen"
                  size="lg"
                  className="h-14 rounded-2xl bg-primary"
                  onPress={() => router.push(`/campaigns/${campaign.id}/send`)}
                >
                  <ButtonText className="text-lg font-semibold text-primary-foreground">
                    Отправить сообщение
                  </ButtonText>
                </Button>
              </PermissionGate>

              <View className="gap-4">
                <Text className="text-sm text-muted-foreground">
                  Получатели · {campaign.recipients.length}
                </Text>
                <View className="gap-5">
                  {campaign.recipients.map((recipient) => (
                    <RecipientRow key={recipient.id} recipient={recipient} />
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
