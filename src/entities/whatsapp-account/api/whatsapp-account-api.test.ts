import { ApiError, whatsappHttp } from '@/shared/api';

import { whatsappAccountApi } from './whatsapp-account-api';

jest.mock('@/shared/api', () => {
  const actual = jest.requireActual('@/shared/api');
  return {
    ...actual,
    whatsappHttp: jest.fn(),
  };
});

const get = jest.fn();
const post = jest.fn();

beforeEach(() => {
  (whatsappHttp as jest.Mock).mockReturnValue({ get, post });
  get.mockReset();
  post.mockReset();
});

describe('list', () => {
  it('нормализует ответ сервера', async () => {
    get.mockResolvedValue({
      data: [
        {
          id: 'acc_1',
          name: 'Main WhatsApp',
          phoneNumber: '996700123456',
          status: 'CONNECTED',
          clientStatus: 'CONNECTED',
          hasActiveClient: true,
          useLimits: true,
        },
      ],
    });

    const accounts = await whatsappAccountApi.list();

    expect(get).toHaveBeenCalledWith('/api/accounts');
    expect(accounts).toEqual([
      {
        id: 'acc_1',
        name: 'Main WhatsApp',
        phoneNumber: '996700123456',
        status: 'CONNECTED',
        clientStatus: 'CONNECTED',
        hasActiveClient: true,
        useLimits: true,
      },
    ]);
  });

  it('подставляет значения по умолчанию для неполных записей', async () => {
    get.mockResolvedValue({ data: [{ id: 'acc_2' }] });

    const [account] = await whatsappAccountApi.list();

    expect(account).toMatchObject({
      name: 'Без названия',
      phoneNumber: null,
      status: 'DISCONNECTED',
      clientStatus: null,
      hasActiveClient: false,
      useLimits: false,
    });
  });

  it('отбрасывает записи без id', async () => {
    get.mockResolvedValue({ data: [{ name: 'мусор' }, { id: 'acc_3' }] });

    const accounts = await whatsappAccountApi.list();

    expect(accounts).toHaveLength(1);
    expect(accounts[0]?.id).toBe('acc_3');
  });

  it('бросает ApiError, если ответ не массив', async () => {
    get.mockResolvedValue({ data: { error: 'oops' } });

    await expect(whatsappAccountApi.list()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('sendMessage', () => {
  const queued = {
    data: { success: true, queued: true, messageId: 'msg_1', jobId: 'job_1', queuePosition: 2 },
  };

  it('нормализует номер и отправляет payload', async () => {
    post.mockResolvedValue(queued);

    const result = await whatsappAccountApi.sendMessage({
      accountId: 'acc_1',
      to: '+996 (700) 123-456',
      message: '  Привет  ',
    });

    expect(post).toHaveBeenCalledWith('/api/messages/send', {
      accountId: 'acc_1',
      to: '996700123456',
      message: 'Привет',
    });
    expect(result.queued).toBe(true);
    expect(result.queuePosition).toBe(2);
  });

  it('сохраняет готовый WhatsApp JID', async () => {
    post.mockResolvedValue(queued);

    await whatsappAccountApi.sendMessage({
      accountId: 'acc_1',
      to: '996700123456@s.whatsapp.net',
      message: 'Привет',
    });

    expect(post.mock.calls[0]?.[1]).toMatchObject({ to: '996700123456@s.whatsapp.net' });
  });

  it('не отправляет пустое сообщение', async () => {
    await expect(
      whatsappAccountApi.sendMessage({ accountId: 'acc_1', to: '996700123456', message: '   ' }),
    ).rejects.toBeInstanceOf(ApiError);
    expect(post).not.toHaveBeenCalled();
  });

  it('не отправляет без получателя', async () => {
    await expect(
      whatsappAccountApi.sendMessage({ accountId: 'acc_1', to: 'нет цифр', message: 'Привет' }),
    ).rejects.toBeInstanceOf(ApiError);
    expect(post).not.toHaveBeenCalled();
  });

  it('бросает ошибку, если сервис не принял сообщение', async () => {
    post.mockResolvedValue({ data: { success: false, queued: false, message: 'Аккаунт офлайн' } });

    await expect(
      whatsappAccountApi.sendMessage({ accountId: 'acc_1', to: '996700123456', message: 'Привет' }),
    ).rejects.toMatchObject({ message: 'Аккаунт офлайн' });
  });
});

describe('connect и qrUrl', () => {
  it('дёргает эндпоинт подключения', async () => {
    post.mockResolvedValue({ data: { success: true, message: 'Client initialization started' } });

    const result = await whatsappAccountApi.connect('acc_1');

    expect(post).toHaveBeenCalledWith('/api/accounts/acc_1/connect');
    expect(result).toEqual({ success: true, message: 'Client initialization started' });
  });

  it('строит ссылку на QR-страницу', () => {
    expect(whatsappAccountApi.qrUrl('acc_1')).toBe('https://whatsapp.test/qr/acc_1');
  });
});
