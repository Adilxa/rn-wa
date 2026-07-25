export const queryKeys = {
  campaigns: {
    all: ['campaigns'] as const,
    list: (filter: string) => ['campaigns', 'list', filter] as const,
    detail: (id: string) => ['campaigns', 'detail', id] as const,
  },
  whatsappAccounts: {
    all: ['whatsapp-accounts'] as const,
    list: () => ['whatsapp-accounts', 'list'] as const,
  },
} as const;
