import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { type CampaignDetails, type CampaignRecipient } from '@/entities/campaign';
import { isAccountReadyToSend, useWhatsappAccountsQuery } from '@/entities/whatsapp-account';
import { ApiError } from '@/shared/api';
import { env, isWhatsappConfigured } from '@/shared/config';
import {
  KG_NATIONAL_LENGTH,
  formatPhone,
  isValidPhone,
  normalizePhone,
  toKgE164Digits,
} from '@/shared/lib';
import {
  Button,
  ButtonSpinner,
  ButtonText,
  Input,
  InputField,
  InputSlot,
  PressableScale,
  Text,
  Textarea,
  TextareaInput,
  useAppToast,
} from '@/shared/ui';

import { applyTemplate } from '../lib/apply-template';
import { useSendMessage } from '../model/use-send-message';

const MAX_LENGTH = 1000;

type SendMessageFormProps = {
  campaign: CampaignDetails;
  onSent?: () => void;
};

export function SendMessageForm({ campaign, onSent }: SendMessageFormProps) {
  const toast = useAppToast();
  const sendMessage = useSendMessage();
  const accountsQuery = useWhatsappAccountsQuery(isWhatsappConfigured);

  const [selectedRecipient, setSelectedRecipient] = useState<CampaignRecipient | null>(
    campaign.recipients[0] ?? null,
  );
  const [manualPhone, setManualPhone] = useState('');
  const [message, setMessage] = useState(() =>
    applyTemplate(campaign.template, {
      name: campaign.recipients[0]?.name.split(' ')[0] ?? 'клиент',
    }),
  );

  const account = useMemo(
    () => accountsQuery.data?.find((item) => item.id === env.whatsappAccountId) ?? null,
    [accountsQuery.data],
  );

  const targetPhone = selectedRecipient ? selectedRecipient.phone : manualPhone;
  const canSend =
    isWhatsappConfigured &&
    isValidPhone(targetPhone) &&
    message.trim().length > 0 &&
    message.length <= MAX_LENGTH &&
    !sendMessage.isPending;

  const submit = () => {
    sendMessage.mutate(
      {
        to: toKgE164Digits(targetPhone) ?? normalizePhone(targetPhone),
        message,
        campaignId: campaign.id,
        recipientId: selectedRecipient?.id,
      },
      {
        onSuccess: (result) => {
          toast('success', 'Принято', result.queued ? 'В очереди отправки' : 'Отправлено');
          onSent?.();
        },
        onError: (error) => {
          toast('error', 'Не отправлено', ApiError.from(error).message);
        },
      },
    );
  };

  return (
    <View className="gap-8">
      {!isWhatsappConfigured ? (
        <Text className="text-base text-warning">Не задан EXPO_PUBLIC_WHATSAPP_ACCOUNT_ID</Text>
      ) : account && !isAccountReadyToSend(account) ? (
        <Text className="text-base text-warning">
          Аккаунт не подключён — сообщение останется в очереди
        </Text>
      ) : null}

      <View className="gap-4">
        <Text className="text-sm text-muted-foreground">Получатель</Text>

        {campaign.recipients.slice(0, 4).map((recipient) => {
          const isActive = selectedRecipient?.id === recipient.id;
          return (
            <PressableScale
              key={recipient.id}
              testID={`recipient-chip-${recipient.id}`}
              hapticFeedback="selection"
              scaleTo={0.98}
              onPress={() => {
                setSelectedRecipient(recipient);
                setMessage(
                  applyTemplate(campaign.template, {
                    name: recipient.name.split(' ')[0] ?? 'клиент',
                  }),
                );
              }}
              className="flex-row items-center justify-between gap-4 py-1"
            >
              <Text className={`text-base ${isActive ? 'text-primary' : 'text-foreground'}`}>
                {recipient.name}
              </Text>
              <Text className="text-sm text-muted-foreground">{formatPhone(recipient.phone)}</Text>
            </PressableScale>
          );
        })}

        <PressableScale
          testID="recipient-chip-manual"
          hapticFeedback="selection"
          scaleTo={0.98}
          onPress={() => setSelectedRecipient(null)}
          className="py-1"
        >
          <Text
            className={`text-base ${selectedRecipient === null ? 'text-primary' : 'text-foreground'}`}
          >
            Другой номер
          </Text>
        </PressableScale>

        {selectedRecipient === null ? (
          <Input className="h-14 rounded-2xl border-0 bg-card px-4 dark:bg-card">
            <InputSlot>
              <Text className="text-base text-muted-foreground">+996</Text>
            </InputSlot>
            <InputField
              testID="manual-phone-input"
              value={manualPhone}
              onChangeText={(next) =>
                setManualPhone(normalizePhone(next).slice(0, KG_NATIONAL_LENGTH))
              }
              placeholder="700 123 456"
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={KG_NATIONAL_LENGTH}
              className="text-base text-foreground"
            />
          </Input>
        ) : null}
      </View>

      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-muted-foreground">Текст</Text>
          <Text
            className={`text-sm ${message.length > MAX_LENGTH ? 'text-destructive' : 'text-muted-foreground'}`}
          >
            {message.length}
          </Text>
        </View>
        <Textarea className="min-h-36 rounded-2xl border-0 bg-card p-2 dark:bg-card">
          <TextareaInput
            testID="message-input"
            value={message}
            onChangeText={setMessage}
            placeholder="Введите текст"
            multiline
            textAlignVertical="top"
            className="text-base text-foreground"
          />
        </Textarea>
      </View>

      <Button
        testID="send-message-button"
        size="lg"
        className="h-14 rounded-2xl bg-primary"
        isDisabled={!canSend}
        onPress={submit}
      >
        {sendMessage.isPending ? <ButtonSpinner className="text-primary-foreground" /> : null}
        <ButtonText className="text-lg font-semibold text-primary-foreground">
          {sendMessage.isPending ? 'Отправляем' : 'Отправить'}
        </ButtonText>
      </Button>
    </View>
  );
}
