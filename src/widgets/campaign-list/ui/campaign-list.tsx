import { type ReactElement } from 'react';
import { RefreshControl, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { CampaignCard, CampaignCardSkeleton, type Campaign } from '@/entities/campaign';
import { SwipeToArchive } from '@/features/archive-campaign';
import { EmptyState, ErrorState, InboxIcon } from '@/shared/ui';

type CampaignListProps = {
  campaigns: Campaign[] | undefined;
  isLoading: boolean;
  isRefreshing: boolean;
  error: unknown;
  canArchive: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onSelect: (campaign: Campaign) => void;
  onArchive: (campaign: Campaign) => void;
  onLongPress?: (campaign: Campaign) => void;
  header?: ReactElement;
};

export function CampaignList({
  campaigns,
  isLoading,
  isRefreshing,
  error,
  canArchive,
  onRefresh,
  onRetry,
  onSelect,
  onArchive,
  onLongPress,
  header,
}: CampaignListProps) {
  if (error && !campaigns) {
    return (
      <View className="flex-1">
        {header}
        <ErrorState error={error} onRetry={onRetry} testID="campaign-list-error" />
      </View>
    );
  }

  if (isLoading && !campaigns) {
    return (
      <View className="flex-1">
        {header}
        <View className="gap-3 px-6">
          {[0, 1, 2, 3].map((key) => (
            <CampaignCardSkeleton key={key} testID={`campaign-skeleton-${key}`} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <Animated.FlatList
      testID="campaign-list"
      data={campaigns ?? []}
      keyExtractor={(item) => (item as Campaign).id}
      ListHeaderComponent={header}
      itemLayoutAnimation={LinearTransition.duration(220)}
      contentContainerClassName="gap-3 px-6 pb-36"
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#25D366" />
      }
      ListEmptyComponent={
        <EmptyState
          testID="campaign-list-empty"
          icon={InboxIcon}
          title="Ничего не найдено"
          description="Измените фильтр или поиск"
        />
      }
      renderItem={({ item }) => {
        const campaign = item as Campaign;
        const card = (
          <CampaignCard campaign={campaign} onPress={onSelect} onLongPress={onLongPress} />
        );

        return (
          <Animated.View entering={FadeIn.duration(220)}>
            {canArchive && campaign.status !== 'archived' ? (
              <SwipeToArchive testID={`swipe-${campaign.id}`} onArchive={() => onArchive(campaign)}>
                {card}
              </SwipeToArchive>
            ) : (
              card
            )}
          </Animated.View>
        );
      }}
    />
  );
}
