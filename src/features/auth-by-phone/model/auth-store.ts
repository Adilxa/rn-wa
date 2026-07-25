import { create } from 'zustand';

import {
  displayNameFromPhone,
  lookupDirectory,
  sessionActions,
  type Role,
  type User,
} from '@/entities/session';
import { whatsappAccountApi } from '@/entities/whatsapp-account';
import { ApiError } from '@/shared/api';
import { env, isWhatsappConfigured } from '@/shared/config';
import { createId, normalizePhone, toKgE164Digits } from '@/shared/lib';

import {
  buildOtpMessage,
  canResend,
  createChallenge,
  markResent,
  verifyChallenge,
  type OtpChallenge,
} from './otp-challenge';

export type AuthStatus = 'idle' | 'sending' | 'awaiting-code' | 'verifying';

export type DeliveryState = 'pending' | 'delivered' | 'undelivered';

type AuthState = {
  challenge: OtpChallenge | null;
  status: AuthStatus;
  error: string | null;
  delivery: DeliveryState;
  deliveryNote: string | null;
};

type AuthActions = {
  requestCode: (input: { phone: string; claimedRole: Role }) => Promise<boolean>;
  resendCode: () => Promise<boolean>;
  verifyCode: (code: string) => Promise<boolean>;
  reset: () => void;
};

export type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  challenge: null,
  status: 'idle',
  error: null,
  delivery: 'pending',
  deliveryNote: null,
};

async function deliverCode(phone: string, code: string): Promise<{ ok: boolean; note: string }> {
  if (!isWhatsappConfigured) {
    return {
      ok: false,
      note: 'WhatsApp-аккаунт не настроен: задайте EXPO_PUBLIC_WHATSAPP_ACCOUNT_ID.',
    };
  }

  try {
    const result = await whatsappAccountApi.sendMessage({
      accountId: env.whatsappAccountId,
      to: phone,
      message: buildOtpMessage(code),
    });
    return {
      ok: true,
      note: result.queued
        ? 'Код поставлен в очередь отправки в WhatsApp.'
        : 'Код отправлен в WhatsApp.',
    };
  } catch (error) {
    return { ok: false, note: ApiError.from(error).message };
  }
}

function resolveUser(phone: string, claimedRole: Role): User {
  const known = lookupDirectory(phone);
  return {
    id: createId('usr'),
    phone: normalizePhone(phone),
    name: known?.name ?? displayNameFromPhone(phone),
    role: known?.role ?? claimedRole,
  };
}

export const useAuthStore = create<AuthStore>()((set, get) => ({
  ...initialState,

  requestCode: async ({ phone, claimedRole }) => {
    const e164 = toKgE164Digits(phone);
    if (e164 === null) {
      set({ error: 'Номер оператора Кыргызстана: 9 цифр, например 700 123 456.' });
      return false;
    }

    set({ status: 'sending', error: null, delivery: 'pending', deliveryNote: null });

    const challenge = createChallenge({ phone: e164, claimedRole });
    const delivery = await deliverCode(challenge.phone, challenge.code);

    set({
      challenge,
      status: 'awaiting-code',
      delivery: delivery.ok ? 'delivered' : 'undelivered',
      deliveryNote: delivery.note,
      error: null,
    });

    return true;
  },

  resendCode: async () => {
    const { challenge } = get();
    if (!challenge || !canResend(challenge)) return false;

    set({ status: 'sending', error: null, delivery: 'pending', deliveryNote: null });

    const next = markResent(challenge);
    const delivery = await deliverCode(next.phone, next.code);

    set({
      challenge: next,
      status: 'awaiting-code',
      delivery: delivery.ok ? 'delivered' : 'undelivered',
      deliveryNote: delivery.note,
    });

    return true;
  },

  verifyCode: async (code) => {
    const { challenge } = get();
    if (!challenge) {
      set({ error: 'Запросите код заново.' });
      return false;
    }

    set({ status: 'verifying', error: null });

    const result = verifyChallenge(challenge, code);
    if (!result.ok) {
      set({ challenge: result.challenge, status: 'awaiting-code', error: result.message });
      return false;
    }

    sessionActions.signIn(resolveUser(challenge.phone, challenge.claimedRole));
    set({ ...initialState });
    return true;
  },

  reset: () => set({ ...initialState }),
}));

export const authActions = {
  reset: () => useAuthStore.getState().reset(),
};
