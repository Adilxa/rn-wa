import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { sessionActions } from '@/entities/session';
import { whatsappAccountApi } from '@/entities/whatsapp-account';
import { renderWithProviders } from '@/shared/testing';

import { useAuthStore } from '../model/auth-store';

import { PhoneForm } from './phone-form';

jest.mock('@/entities/whatsapp-account', () => ({
  whatsappAccountApi: { sendMessage: jest.fn() },
}));

const sendMessage = whatsappAccountApi.sendMessage as jest.MockedFunction<
  typeof whatsappAccountApi.sendMessage
>;

beforeEach(() => {
  sendMessage.mockResolvedValue({
    success: true,
    queued: true,
    messageId: 'msg_1',
    jobId: 'job_1',
    queuePosition: 1,
    message: null,
  });
  useAuthStore.getState().reset();
  sessionActions.reset();
});

describe('PhoneForm', () => {
  it('показывает подсказку о формате для короткого номера', async () => {
    await renderWithProviders(<PhoneForm onCodeRequested={jest.fn()} />);

    await fireEvent.changeText(screen.getByTestId('phone-input'), '12345');
    await fireEvent(screen.getByTestId('phone-input'), 'blur');

    expect(screen.getByTestId('phone-validation')).toBeOnTheScreen();
  });

  it('оставляет во вводе только девять цифр национального номера', async () => {
    await renderWithProviders(<PhoneForm onCodeRequested={jest.fn()} />);

    await fireEvent.changeText(screen.getByTestId('phone-input'), '(555) 987-654-11');

    expect(screen.getByTestId('phone-input')).toHaveDisplayValue('555987654');
  });

  it('отклоняет городской код Кыргызстана', async () => {
    await renderWithProviders(<PhoneForm onCodeRequested={jest.fn()} />);

    await fireEvent.changeText(screen.getByTestId('phone-input'), '312881234');
    await fireEvent(screen.getByTestId('phone-input'), 'blur');

    expect(screen.getByTestId('phone-validation')).toHaveTextContent(
      'Такого мобильного кода нет в Кыргызстане',
    );
  });

  it('по умолчанию выбрана роль менеджера', async () => {
    await renderWithProviders(<PhoneForm onCodeRequested={jest.fn()} />);

    expect(screen.getByRole('radio', { selected: true })).toHaveTextContent('Менеджер');
  });

  it('отправляет код и сообщает наверх об успешном запросе', async () => {
    const onCodeRequested = jest.fn();
    await renderWithProviders(<PhoneForm onCodeRequested={onCodeRequested} />);

    await fireEvent.changeText(screen.getByTestId('phone-input'), '555001133');
    await fireEvent.press(screen.getByTestId('request-code-button'));

    await waitFor(() => {
      expect(onCodeRequested).toHaveBeenCalledTimes(1);
    });

    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(sendMessage.mock.calls[0]?.[0]?.to).toBe('996555001133');
  });

  it('меняет заявленную роль через переключатель', async () => {
    await renderWithProviders(<PhoneForm onCodeRequested={jest.fn()} />);

    await fireEvent.press(screen.getByTestId('role-option-viewer'));
    await fireEvent.changeText(screen.getByTestId('phone-input'), '555001133');
    await fireEvent.press(screen.getByTestId('request-code-button'));

    await waitFor(() => {
      expect(useAuthStore.getState().challenge?.claimedRole).toBe('viewer');
    });
  });
});
