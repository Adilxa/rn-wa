import { memo } from 'react';
import { View } from 'react-native';

import { formatCount, formatRelativeTime } from '@/shared/lib';
import { PressableScale, StatusPill, Text } from '@/shared/ui';

import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS_TONES } from '../model/campaign-status';
import { type Campaign } from '../model/types';

type CampaignCardProps = {
  campaign: Campaign;
  onPress?: (campaign: Campaign) => void;
  onLongPress?: (campaign: Campaign) => void;
  testID?: string;
};

function CampaignCardComponent({ campaign, onPress, onLongPress, testID }: CampaignCardProps) {
  return (
    <PressableScale
      testID={testID ?? `campaign-card-${campaign.id}`}
      accessibilityRole="button"
      accessibilityLabel={`Рассылка ${campaign.name}, статус ${CAMPAIGN_STATUS_LABELS[campaign.status]}`}
      onPress={() => onPress?.(campaign)}
      onLongPress={() => onLongPress?.(campaign)}
      delayLongPress={280}
      scaleTo={0.98}
      className="rounded-2xl"
    >
      <View className="gap-2 rounded-2xl bg-card px-4 py-3.5">
        <Text numberOfLines={1} className="text-lg font-semibold text-foreground">
          {campaign.name}
        </Text>

        <View className="flex-row items-center justify-between gap-3">
          <StatusPill
            label={CAMPAIGN_STATUS_LABELS[campaign.status]}
            tone={CAMPAIGN_STATUS_TONES[campaign.status]}
          />
          <Text numberOfLines={1} className="shrink text-sm text-muted-foreground">
            {formatCount(campaign.delivered)} из {formatCount(campaign.audienceSize)} ·{' '}
            {formatRelativeTime(campaign.createdAt)}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

export const CampaignCard = memo(CampaignCardComponent);
