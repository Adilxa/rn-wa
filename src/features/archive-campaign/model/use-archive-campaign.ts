import { useMutation, useQueryClient } from '@tanstack/react-query';

import { campaignApi, type Campaign } from '@/entities/campaign';
import { queryKeys } from '@/shared/config';
import { haptics } from '@/shared/lib';

type ListSnapshot = [readonly unknown[], Campaign[] | undefined][];

export function useArchiveCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId: string) => campaignApi.archive(campaignId),

    onMutate: async (campaignId): Promise<{ snapshot: ListSnapshot }> => {
      await queryClient.cancelQueries({ queryKey: queryKeys.campaigns.all });

      const snapshot = queryClient.getQueriesData<Campaign[]>({
        queryKey: queryKeys.campaigns.all,
      }) as ListSnapshot;

      queryClient.setQueriesData<Campaign[]>({ queryKey: queryKeys.campaigns.all }, (current) =>
        Array.isArray(current) ? current.filter((campaign) => campaign.id !== campaignId) : current,
      );

      return { snapshot };
    },

    onError: (_error, _campaignId, context) => {
      haptics.error();
      context?.snapshot.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
    },

    onSuccess: () => {
      haptics.success();
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}
