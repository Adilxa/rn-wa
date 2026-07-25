import { useMemo } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { deliveryProgress, useCampaignsQuery, type Campaign } from '@/entities/campaign';
import { formatCount, formatPercent } from '@/shared/lib';
import { ErrorState, Screen, Skeleton, Text } from '@/shared/ui';

type Totals = {
  audience: number;
  delivered: number;
  read: number;
  failed: number;
};

function sumTotals(campaigns: Campaign[]): Totals {
  return campaigns.reduce<Totals>(
    (acc, campaign) => ({
      audience: acc.audience + campaign.audienceSize,
      delivered: acc.delivered + campaign.delivered,
      read: acc.read + campaign.read,
      failed: acc.failed + campaign.failed,
    }),
    { audience: 0, delivered: 0, read: 0, failed: 0 },
  );
}

export function AnalyticsPage() {
  const query = useCampaignsQuery('all', '');

  const { totals, top } = useMemo(() => {
    const campaigns = query.data ?? [];
    return {
      totals: sumTotals(campaigns),
      top: [...campaigns]
        .filter((campaign) => campaign.delivered > 0)
        .sort((left, right) => deliveryProgress(right) - deliveryProgress(left))
        .slice(0, 5),
    };
  }, [query.data]);

  if (query.isError) {
    return (
      <Screen testID="analytics-error">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </Screen>
    );
  }

  const readRate = totals.delivered > 0 ? totals.read / totals.delivered : 0;
  const deliveryRate = totals.audience > 0 ? totals.delivered / totals.audience : 0;

  const rows = [
    { label: 'Контактов', value: formatCount(totals.audience) },
    { label: 'Доставлено', value: formatPercent(deliveryRate) },
    { label: 'Прочитано', value: formatPercent(readRate) },
    { label: 'Ошибок', value: formatCount(totals.failed) },
  ];

  return (
    <Screen testID="analytics-page">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-10 px-6 pb-36 pt-4"
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isLoading}
            onRefresh={() => void query.refetch()}
            tintColor="#25D366"
          />
        }
      >
        <Text className="text-4xl font-bold text-foreground">Аналитика</Text>

        {query.isLoading ? (
          <View className="gap-3" testID="analytics-skeleton">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </View>
        ) : (
          <>
            <View className="gap-4 rounded-2xl bg-card p-4">
              {rows.map((row) => (
                <View key={row.label} className="flex-row items-center justify-between gap-4">
                  <Text className="text-base text-muted-foreground">{row.label}</Text>
                  <Text
                    maxFontSizeMultiplier={1.3}
                    className="text-xl font-semibold text-foreground"
                  >
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>

            <View className="gap-5">
              <Text className="text-sm text-muted-foreground">Лучшие по доставке</Text>
              {top.map((campaign) => (
                <View key={campaign.id} className="flex-row items-center justify-between gap-4">
                  <Text numberOfLines={1} className="flex-1 text-base text-foreground">
                    {campaign.name}
                  </Text>
                  <Text className="text-base font-semibold text-primary">
                    {formatPercent(deliveryProgress(campaign))}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
