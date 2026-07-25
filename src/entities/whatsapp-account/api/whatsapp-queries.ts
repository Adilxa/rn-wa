import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/shared/config';

import { isTransitionalStatus } from '../model/account-status';

import { whatsappAccountApi } from './whatsapp-account-api';

const POLL_INTERVAL_MS = 5_000;

export function useWhatsappAccountsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.whatsappAccounts.list(),
    queryFn: () => whatsappAccountApi.list(),
    enabled,
    staleTime: 10_000,
    retry: 1,
    refetchInterval: (query) => {
      const accounts = query.state.data;
      if (!accounts) return false;
      return accounts.some((account) => isTransitionalStatus(account.status))
        ? POLL_INTERVAL_MS
        : false;
    },
  });
}
