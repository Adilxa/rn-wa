import { View } from 'react-native';

import { formatPhone } from '@/shared/lib';
import { StatusPill, Text } from '@/shared/ui';

import { RECIPIENT_STATUS_LABELS, RECIPIENT_STATUS_TONES } from '../model/campaign-status';
import { type CampaignRecipient } from '../model/types';

type RecipientRowProps = {
  recipient: CampaignRecipient;
  testID?: string;
};

export function RecipientRow({ recipient, testID }: RecipientRowProps) {
  return (
    <View
      testID={testID ?? `recipient-${recipient.id}`}
      className="flex-row items-center justify-between gap-4"
    >
      <View className="flex-1 gap-1">
        <Text numberOfLines={1} className="text-base text-foreground">
          {recipient.name}
        </Text>
        <Text className="text-sm text-muted-foreground">{formatPhone(recipient.phone)}</Text>
      </View>
      <StatusPill
        label={RECIPIENT_STATUS_LABELS[recipient.status]}
        tone={RECIPIENT_STATUS_TONES[recipient.status]}
      />
    </View>
  );
}
