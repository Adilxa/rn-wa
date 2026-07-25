import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { formatSeconds, haptics, maskPhone, useCountdown } from '@/shared/lib';
import { Button, ButtonSpinner, ButtonText, OtpField, Text } from '@/shared/ui';

import { useAuthStore } from '../model/auth-store';
import { OTP_CODE_LENGTH, OTP_RESEND_COOLDOWN_MS } from '../model/otp-challenge';

type OtpFormProps = {
  onVerified: () => void;
  onChangePhone: () => void;
};

export function OtpForm({ onVerified, onChangePhone }: OtpFormProps) {
  const [code, setCode] = useState('');
  const challenge = useAuthStore((state) => state.challenge);
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const delivery = useAuthStore((state) => state.delivery);
  const deliveryNote = useAuthStore((state) => state.deliveryNote);
  const verifyCode = useAuthStore((state) => state.verifyCode);
  const resendCode = useAuthStore((state) => state.resendCode);

  const cooldownLeft = useCountdown(
    challenge ? challenge.lastSentAt + OTP_RESEND_COOLDOWN_MS : null,
  );

  const isVerifying = status === 'verifying';
  const isSending = status === 'sending';

  useEffect(() => {
    if (code.length !== OTP_CODE_LENGTH || isVerifying) return;

    void (async () => {
      const ok = await verifyCode(code);
      if (ok) {
        haptics.success();
        onVerified();
      } else {
        setCode('');
      }
    })();
  }, [code, isVerifying, verifyCode, onVerified]);

  if (!challenge) return null;

  return (
    <View className="gap-8">
      <Text className="text-base text-muted-foreground">{maskPhone(challenge.phone)}</Text>

      <OtpField
        value={code}
        onChange={setCode}
        length={OTP_CODE_LENGTH}
        hasError={Boolean(error)}
        editable={!isVerifying}
      />

      {error ? (
        <Text testID="otp-error" className="text-sm text-destructive">
          {error}
        </Text>
      ) : null}

      {delivery === 'undelivered' ? (
        <Text className="text-sm text-warning">
          {deliveryNote ?? 'Не удалось доставить код'}
          {__DEV__ ? ` · код: ${challenge.code}` : ''}
        </Text>
      ) : null}

      <Button
        testID="resend-code-button"
        variant="outline"
        size="lg"
        className="h-12 rounded-2xl border-0 bg-card"
        isDisabled={cooldownLeft > 0 || isSending}
        onPress={() => {
          setCode('');
          void resendCode();
        }}
      >
        {isSending ? <ButtonSpinner /> : null}
        <ButtonText className="text-base text-foreground">
          {cooldownLeft > 0
            ? `Отправить снова через ${formatSeconds(cooldownLeft)}`
            : 'Отправить снова'}
        </ButtonText>
      </Button>

      <Button variant="link" size="lg" onPress={onChangePhone}>
        <ButtonText className="text-base text-muted-foreground">Изменить номер</ButtonText>
      </Button>
    </View>
  );
}
