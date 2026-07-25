import { useState } from 'react';
import { View } from 'react-native';

import { type Role } from '@/entities/session';
import {
  KG_COUNTRY_CODE,
  KG_NATIONAL_LENGTH,
  isValidPhone,
  normalizePhone,
  toKgNational,
} from '@/shared/lib';
import { Button, ButtonSpinner, ButtonText, Input, InputField, InputSlot, Text } from '@/shared/ui';

import { useAuthStore } from '../model/auth-store';

import { RolePicker } from './role-picker';

type PhoneFormProps = {
  onCodeRequested?: () => void;
};

/** Поле хранит только национальный номер, поэтому вставленный `+996`/`0` срезается. */
function toNationalInput(raw: string): string {
  const digits = normalizePhone(raw);
  const national =
    toKgNational(digits) ??
    (digits.startsWith(KG_COUNTRY_CODE) ? digits.slice(KG_COUNTRY_CODE.length) : digits).replace(
      /^0/,
      '',
    );

  return national.slice(0, KG_NATIONAL_LENGTH);
}

export function PhoneForm({ onCodeRequested }: PhoneFormProps) {
  const [national, setNational] = useState('');
  const [role, setRole] = useState<Role>('manager');
  const [touched, setTouched] = useState(false);

  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const requestCode = useAuthStore((state) => state.requestCode);

  const isSending = status === 'sending';
  const isComplete = national.length === KG_NATIONAL_LENGTH;
  const isValid = isValidPhone(national);
  const showValidation = touched && national.length > 0 && !isValid;

  const submit = async () => {
    setTouched(true);
    const ok = await requestCode({ phone: national, claimedRole: role });
    if (ok) {
      onCodeRequested?.();
    }
  };

  return (
    <View className="gap-8">
      <View className="gap-3">
        <Text className="text-sm text-muted-foreground">Номер WhatsApp</Text>
        <Input
          isInvalid={showValidation}
          className="h-14 rounded-2xl border-0 bg-card px-4 dark:bg-card"
        >
          <InputSlot>
            <Text className="text-xl text-muted-foreground">+996</Text>
          </InputSlot>
          <InputField
            testID="phone-input"
            value={national}
            onChangeText={(next) => setNational(toNationalInput(next))}
            onBlur={() => setTouched(true)}
            placeholder="700 123 456"
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={KG_NATIONAL_LENGTH}
            returnKeyType="done"
            onSubmitEditing={submit}
            className="text-xl text-foreground"
          />
        </Input>
        {showValidation ? (
          <Text testID="phone-validation" className="text-sm text-destructive">
            {isComplete
              ? 'Такого мобильного кода нет в Кыргызстане'
              : `Нужно ${KG_NATIONAL_LENGTH} цифр после +996`}
          </Text>
        ) : null}
        {error ? (
          <Text testID="auth-error" className="text-sm text-destructive">
            {error}
          </Text>
        ) : null}
      </View>

      <View className="gap-3">
        <Text className="text-sm text-muted-foreground">Роль</Text>
        <RolePicker value={role} onChange={setRole} disabled={isSending} />
      </View>

      <Button
        testID="request-code-button"
        size="lg"
        className="h-14 rounded-2xl bg-primary"
        isDisabled={isSending || !isValid}
        onPress={submit}
      >
        {isSending ? <ButtonSpinner className="text-primary-foreground" /> : null}
        <ButtonText className="text-lg font-semibold text-primary-foreground">
          {isSending ? 'Отправляем' : 'Получить код'}
        </ButtonText>
      </Button>
    </View>
  );
}
