import { type ReactNode } from 'react';
import { View } from 'react-native';

import { formatPhone } from '@/shared/lib';
import { StatusPill, Text } from '@/shared/ui';

import {
  isAccountReadyToSend,
  WHATSAPP_STATUS_LABELS,
  WHATSAPP_STATUS_TONES,
} from '../model/account-status';
import { type WhatsAppAccount } from '../model/types';

type AccountCardProps = {
  account: WhatsAppAccount;
  footer?: ReactNode;
  testID?: string;
};

export function AccountCard({ account, footer, testID }: AccountCardProps) {
  const ready = isAccountReadyToSend(account);

  return (
    <View testID={testID ?? `account-card-${account.id}`} className="gap-3 rounded-2xl bg-card p-4">
      <Text numberOfLines={1} className="text-xl font-semibold text-foreground">
        {account.name}
      </Text>
      <Text className="text-base text-muted-foreground">
        {account.phoneNumber ? formatPhone(account.phoneNumber) : 'Номер не привязан'}
      </Text>

      <StatusPill
        label={WHATSAPP_STATUS_LABELS[account.status]}
        tone={WHATSAPP_STATUS_TONES[account.status]}
      />
      <StatusPill
        label={ready ? 'Готов к отправке' : 'Отправка недоступна'}
        tone={ready ? 'success' : 'warning'}
      />

      {footer}
    </View>
  );
}
