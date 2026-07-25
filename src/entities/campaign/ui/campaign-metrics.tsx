import { View } from 'react-native';

import { formatCount, formatPercent } from '@/shared/lib';
import { Text } from '@/shared/ui';

import { deliveryProgress, readRate } from '../model/campaign-status';
import { type Campaign } from '../model/types';

type CampaignMetricsProps = {
  campaign: Campaign;
};

export function CampaignMetrics({ campaign }: CampaignMetricsProps) {
  const metrics = [
    { label: 'Аудитория', value: formatCount(campaign.audienceSize) },
    { label: 'Доставлено', value: formatPercent(deliveryProgress(campaign)) },
    { label: 'Прочитано', value: formatPercent(readRate(campaign)) },
    { label: 'Ошибки', value: formatCount(campaign.failed) },
  ];

  return (
    <View className="gap-4 rounded-2xl bg-card p-4">
      {metrics.map((metric) => (
        <View key={metric.label} className="flex-row items-center justify-between gap-4">
          <Text className="text-base text-muted-foreground">{metric.label}</Text>
          <Text maxFontSizeMultiplier={1.3} className="text-xl font-semibold text-foreground">
            {metric.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
