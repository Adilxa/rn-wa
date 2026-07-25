import { sessionActions, useSessionStore } from '@/entities/session';
import { whatsappAccountApi } from '@/entities/whatsapp-account';
import { ApiError } from '@/shared/api';

import { useAuthStore } from './auth-store';
import { OTP_RESEND_COOLDOWN_MS } from './otp-challenge';

jest.mock('@/entities/whatsapp-account', () => ({
  whatsappAccountApi: {
    sendMessage: jest.fn(),
  },
}));

const sendMessage = whatsappAccountApi.sendMessage as jest.MockedFunction<
  typeof whatsappAccountApi.sendMessage
>;

const deliveredResult = {
  success: true,
  queued: true,
  messageId: 'msg_1',
  jobId: 'job_1',
  queuePosition: 1,
  message: 'Message queued for delivery',
};

beforeEach(() => {
  sendMessage.mockResolvedValue(deliveredResult);
  useAuthStore.getState().reset();
  sessionActions.reset();
});

describe('requestCode', () => {
  it('отклоняет некорректный номер, не обращаясь к API', async () => {
    const ok = await useAuthStore.getState().requestCode({ phone: '123', claimedRole: 'manager' });

    expect(ok).toBe(false);
    expect(sendMessage).not.toHaveBeenCalled();
    expect(useAuthStore.getState().error).toBeTruthy();
  });

  it('отправляет код через WhatsApp и переходит к вводу кода', async () => {
    const ok = await useAuthStore
      .getState()
      .requestCode({ phone: '996555001133', claimedRole: 'manager' });

    expect(ok).toBe(true);
    expect(sendMessage).toHaveBeenCalledTimes(1);

    const call = sendMessage.mock.calls[0]?.[0];
    expect(call?.to).toBe('996555001133');
    expect(call?.message).toContain(useAuthStore.getState().challenge?.code ?? '');

    expect(useAuthStore.getState().status).toBe('awaiting-code');
    expect(useAuthStore.getState().delivery).toBe('delivered');
  });

  it('не блокирует вход, если доставка не удалась', async () => {
    sendMessage.mockRejectedValueOnce(new ApiError('network', 'Нет соединения'));

    const ok = await useAuthStore
      .getState()
      .requestCode({ phone: '996555001133', claimedRole: 'viewer' });

    expect(ok).toBe(true);
    expect(useAuthStore.getState().delivery).toBe('undelivered');
    expect(useAuthStore.getState().deliveryNote).toContain('Нет соединения');
  });
});

describe('verifyCode', () => {
  it('создаёт сессию с заявленной ролью для неизвестного номера', async () => {
    await useAuthStore.getState().requestCode({ phone: '996555001133', claimedRole: 'manager' });
    const code = useAuthStore.getState().challenge?.code ?? '';

    const ok = await useAuthStore.getState().verifyCode(code);

    expect(ok).toBe(true);
    expect(useSessionStore.getState().session?.user.role).toBe('manager');
    expect(useSessionStore.getState().session?.user.phone).toBe('996555001133');
    expect(useAuthStore.getState().challenge).toBeNull();
  });

  it('роль из справочника перекрывает заявленную', async () => {
    await useAuthStore.getState().requestCode({ phone: '996700123456', claimedRole: 'viewer' });
    const code = useAuthStore.getState().challenge?.code ?? '';

    await useAuthStore.getState().verifyCode(code);

    expect(useSessionStore.getState().session?.user.role).toBe('admin');
    expect(useSessionStore.getState().session?.user.name).toBe('Айгуль Токтосунова');
  });

  it('неверный код не создаёт сессию и показывает ошибку', async () => {
    await useAuthStore.getState().requestCode({ phone: '996555001133', claimedRole: 'manager' });

    const ok = await useAuthStore.getState().verifyCode('000000');

    expect(ok).toBe(false);
    expect(useSessionStore.getState().session).toBeNull();
    expect(useAuthStore.getState().error).toContain('Неверный код');
    expect(useAuthStore.getState().challenge?.attemptsLeft).toBe(2);
  });

  it('без активного запроса код не проверяется', async () => {
    const ok = await useAuthStore.getState().verifyCode('123456');

    expect(ok).toBe(false);
    expect(useAuthStore.getState().error).toBe('Запросите код заново.');
  });
});

describe('resendCode', () => {
  it('не отправляет повторно во время кулдауна', async () => {
    await useAuthStore.getState().requestCode({ phone: '996555001133', claimedRole: 'manager' });
    sendMessage.mockClear();

    const ok = await useAuthStore.getState().resendCode();

    expect(ok).toBe(false);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it('отправляет новый код после кулдауна', async () => {
    await useAuthStore.getState().requestCode({ phone: '996555001133', claimedRole: 'manager' });
    const firstCode = useAuthStore.getState().challenge?.code;
    sendMessage.mockClear();

    const challenge = useAuthStore.getState().challenge;
    useAuthStore.setState({
      challenge: challenge
        ? { ...challenge, lastSentAt: Date.now() - OTP_RESEND_COOLDOWN_MS - 1 }
        : null,
    });

    const ok = await useAuthStore.getState().resendCode();

    expect(ok).toBe(true);
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().challenge?.code).not.toBe(firstCode);
    expect(useAuthStore.getState().challenge?.attemptsLeft).toBe(3);
  });
});
