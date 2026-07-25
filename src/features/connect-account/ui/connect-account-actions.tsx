import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import { whatsappAccountApi, type WhatsAppAccount } from '@/entities/whatsapp-account';
import { ApiError } from '@/shared/api';
import { queryKeys } from '@/shared/config';
import { Button, ButtonSpinner, ButtonText, useAppToast } from '@/shared/ui';

type ConnectAccountActionsProps = {
  account: WhatsAppAccount;
};

export function ConnectAccountActions({ account }: ConnectAccountActionsProps) {
  const toast = useAppToast();
  const queryClient = useQueryClient();

  const connect = useMutation({
    mutationFn: () => whatsappAccountApi.connect(account.id),
    onSuccess: (result) => {
      toast('success', 'Подключение запущено', result.message);
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsappAccounts.all });
    },
    onError: (error) => {
      toast('error', 'Не удалось подключить', ApiError.from(error).message);
    },
  });

  const openQr = async () => {
    try {
      await WebBrowser.openBrowserAsync(whatsappAccountApi.qrUrl(account.id));
    } catch {
      toast('error', 'Не удалось открыть QR');
    }
  };

  return (
    <View className="gap-3 pt-2">
      <Button
        testID={`connect-account-${account.id}`}
        size="lg"
        className="h-14 rounded-2xl bg-primary"
        isDisabled={connect.isPending}
        onPress={() => connect.mutate()}
      >
        {connect.isPending ? <ButtonSpinner className="text-primary-foreground" /> : null}
        <ButtonText className="text-base font-semibold text-primary-foreground">
          Подключить
        </ButtonText>
      </Button>
      <Button
        testID={`open-qr-${account.id}`}
        size="lg"
        variant="outline"
        className="h-14 rounded-2xl border-0 bg-card"
        onPress={openQr}
      >
        <ButtonText className="text-base text-foreground">Открыть QR</ButtonText>
      </Button>
    </View>
  );
}
