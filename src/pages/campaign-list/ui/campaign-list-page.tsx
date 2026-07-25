import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCampaignsQuery, type Campaign, type CampaignFilter } from '@/entities/campaign';
import { useHasPermission } from '@/entities/session';
import { useArchiveCampaign } from '@/features/archive-campaign';
import { CampaignFilters } from '@/features/filter-campaigns';
import { useDebouncedValue } from '@/shared/lib';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  ActionsheetItemText,
  Screen,
  Text,
  useAppToast,
} from '@/shared/ui';
import { CampaignList } from '@/widgets/campaign-list';

export function CampaignListPage() {
  const router = useRouter();
  const toast = useAppToast();
  const canArchive = useHasPermission('campaign.archive');

  const [filter, setFilter] = useState<CampaignFilter>('all');
  const [search, setSearch] = useState('');
  const [sheetCampaign, setSheetCampaign] = useState<Campaign | null>(null);

  const debouncedSearch = useDebouncedValue(search, 300);
  const campaignsQuery = useCampaignsQuery(filter, debouncedSearch);
  const archive = useArchiveCampaign();

  const openDetails = (campaign: Campaign) => {
    router.push(`/campaigns/${campaign.id}`);
  };

  const archiveCampaign = (campaign: Campaign) => {
    archive.mutate(campaign.id, {
      onSuccess: () => toast('success', 'В архиве', campaign.name),
      onError: () => toast('error', 'Не удалось архивировать', campaign.name),
    });
  };

  return (
    <Screen testID="campaign-list-page">
      <CampaignList
        campaigns={campaignsQuery.data}
        isLoading={campaignsQuery.isLoading}
        isRefreshing={campaignsQuery.isRefetching && !campaignsQuery.isLoading}
        error={campaignsQuery.error}
        canArchive={canArchive}
        onRefresh={() => void campaignsQuery.refetch()}
        onRetry={() => void campaignsQuery.refetch()}
        onSelect={openDetails}
        onArchive={archiveCampaign}
        onLongPress={setSheetCampaign}
        header={
          <View className="gap-6 px-6 pb-5 pt-4">
            <Text className="text-4xl font-bold text-foreground">Рассылки</Text>
            <CampaignFilters
              filter={filter}
              onFilterChange={setFilter}
              search={search}
              onSearchChange={setSearch}
            />
          </View>
        }
      />

      <Actionsheet isOpen={sheetCampaign !== null} onClose={() => setSheetCampaign(null)}>
        <ActionsheetBackdrop />
        <ActionsheetContent className="bg-card pb-10">
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>

          <Text
            numberOfLines={2}
            className="w-full px-3 pb-2 pt-4 text-lg font-semibold text-foreground"
          >
            {sheetCampaign?.name}
          </Text>

          <ActionsheetItem
            onPress={() => {
              const campaign = sheetCampaign;
              setSheetCampaign(null);
              if (campaign) openDetails(campaign);
            }}
          >
            <ActionsheetItemText className="text-base text-foreground">Открыть</ActionsheetItemText>
          </ActionsheetItem>

          {canArchive && sheetCampaign?.status !== 'archived' ? (
            <ActionsheetItem
              testID="sheet-archive"
              onPress={() => {
                const campaign = sheetCampaign;
                setSheetCampaign(null);
                if (campaign) archiveCampaign(campaign);
              }}
            >
              <ActionsheetItemText className="text-base text-destructive">
                В архив
              </ActionsheetItemText>
            </ActionsheetItem>
          ) : null}
        </ActionsheetContent>
      </Actionsheet>
    </Screen>
  );
}
