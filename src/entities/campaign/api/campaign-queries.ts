import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/shared/config';

import { type CampaignFilter } from '../model/types';

import { campaignApi } from './campaign-api';

export function useCampaignsQuery(filter: CampaignFilter, search: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.list(`${filter}:${search}`),
    queryFn: () => campaignApi.list({ filter, search }),
    staleTime: 30_000,
  });
}

export function useCampaignQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.detail(id),
    queryFn: () => campaignApi.getById(id),
    enabled: id.length > 0,
    staleTime: 15_000,
  });
}
