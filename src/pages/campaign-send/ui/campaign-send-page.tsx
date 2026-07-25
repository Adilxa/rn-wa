import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { useCampaignQuery } from '@/entities/campaign';
import { SendMessageForm } from '@/features/send-message';
import {
  ArrowLeftIcon,
  ErrorState,
  Icon,
  PressableScale,
  Screen,
  Spinner,
  Text,
} from '@/shared/ui';

type CampaignSendPageProps = {
  campaignId: string;
};

export function CampaignSendPage({ campaignId }: CampaignSendPageProps) {
  const router = useRouter();
  const query = useCampaignQuery(campaignId);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(`/campaigns/${campaignId}`);
    }
  };

  return (
    <Screen edges={['top']} scrollable avoidKeyboard testID="campaign-send-page">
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

      <View className="flex-1 gap-8 px-6 pb-12 pt-4">
        {query.isLoading ? (
          <View className="flex-1 items-center justify-center py-20">
            <Spinner size="large" className="text-primary" />
          </View>
        ) : query.isError || !query.data ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <Text className="text-4xl font-bold text-foreground">Сообщение</Text>
            <SendMessageForm campaign={query.data} onSent={goBack} />
          </>
        )}
      </View>
    </Screen>
  );
}
