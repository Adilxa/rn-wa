import { useMutation, useQueryClient } from '@tanstack/react-query';

import { campaignApi } from '@/entities/campaign';
import { whatsappAccountApi, type SendMessageResult } from '@/entities/whatsapp-account';
import { env, queryKeys } from '@/shared/config';
import { haptics } from '@/shared/lib';

export type SendMessageVariables = {
  to: string;
  message: string;
  campaignId?: string;
  recipientId?: string;
};

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation<SendMessageResult, unknown, SendMessageVariables>({
    mutationFn: async ({ to, message }) =>
      whatsappAccountApi.sendMessage({ accountId: env.whatsappAccountId, to, message }),

    onSuccess: async (_result, variables) => {
      haptics.success();
      if (variables.campaignId && variables.recipientId) {
        await campaignApi.setRecipientStatus(variables.campaignId, variables.recipientId, 'queued');
        await queryClient.invalidateQueries({
          queryKey: queryKeys.campaigns.detail(variables.campaignId),
        });
      }
    },

    onError: () => {
      haptics.error();
    },
  });
}
