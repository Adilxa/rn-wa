import {
  type CampaignDetails,
  type CampaignRecipient,
  type CampaignRecipientStatus,
  type CampaignStatus,
} from '../model/types';

const NAMES = [
  'Чёрная пятница — напоминание',
  'OTP для входа в кабинет',
  'Подтверждение записи к врачу',
  'Статус доставки заказа',
  'Реактивация спящих клиентов',
  'Опрос удовлетворённости',
  'Приглашение на вебинар',
  'Продление подписки',
  'Возврат брошенной корзины',
  'Уведомление об оплате',
  'Новогодняя рассылка',
  'Онбординг новых пользователей',
] as const;

const SUMMARIES = [
  'Сегмент активных клиентов за последние 30 дней',
  'Транзакционные сообщения по событию входа',
  'Клиенты с подтверждённой записью на завтра',
  'Заказы в статусе «передан курьеру»',
  'Не открывали приложение более 60 дней',
  'Клиенты, завершившие покупку на прошлой неделе',
] as const;

const OWNERS = ['Айгуль Т.', 'Сергей Д.', 'Марат К.', 'Динара А.'] as const;

const TAGS = ['промо', 'транзакционные', 'сервисные', 'реактивация', 'опрос'] as const;

const TEMPLATES = [
  'Здравствуйте, {name}! Ваш код подтверждения: {code}. Никому его не сообщайте.',
  'Здравствуйте, {name}! Ваш заказ №{order} передан в доставку.',
  '{name}, напоминаем о записи завтра в {time}. Ответьте «1», чтобы подтвердить.',
  '{name}, дарим 15% на следующий заказ по промокоду PULSE15.',
] as const;

const RECIPIENT_NAMES = [
  'Алина Мурзаева',
  'Тимур Асанов',
  'Ольга Ким',
  'Рустам Бек',
  'Мария Ли',
  'Нурлан Осмонов',
  'Дарья Волкова',
  'Эрлан Жумабеков',
  'Ксения Петрова',
  'Азамат Садыков',
] as const;

const STATUS_CYCLE: CampaignStatus[] = [
  'running',
  'completed',
  'scheduled',
  'completed',
  'draft',
  'failed',
  'completed',
  'archived',
];

const RECIPIENT_STATUS_CYCLE: CampaignRecipientStatus[] = [
  'read',
  'delivered',
  'delivered',
  'queued',
  'failed',
  'read',
  'pending',
];

const DAY_MS = 24 * 60 * 60 * 1000;
const CAMPAIGN_COUNT = 12;

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function at<T>(items: readonly T[], index: number): T {
  return items[((index % items.length) + items.length) % items.length] as T;
}

function buildRecipients(
  campaignId: string,
  campaignIndex: number,
  count: number,
  random: () => number,
  now: number,
) {
  return Array.from({ length: count }, (_, index): CampaignRecipient => {
    const seed = campaignIndex * 7 + index;
    const subscriber = 700_000_000 + ((seed * 8_675_309) % 99_999_999);

    return {
      id: `${campaignId}-r${index + 1}`,
      name: at(RECIPIENT_NAMES, seed),
      phone: `996${subscriber}`,
      status: at(RECIPIENT_STATUS_CYCLE, index),
      updatedAt: new Date(now - Math.floor(random() * 6 + 1) * 3600_000).toISOString(),
    };
  });
}

export function buildSeedCampaigns(now: number = Date.now()): CampaignDetails[] {
  const random = mulberry32(20260725);

  return Array.from({ length: CAMPAIGN_COUNT }, (_, index): CampaignDetails => {
    const id = `cmp_${(index + 1).toString().padStart(3, '0')}`;
    const status = at(STATUS_CYCLE, index);
    const audienceSize = 120 + Math.floor(random() * 4200);
    const deliveredRatio =
      status === 'completed' ? 0.97 : status === 'running' ? 0.62 : status === 'failed' ? 0.31 : 0;
    const delivered = Math.round(audienceSize * deliveredRatio);
    const read = Math.round(delivered * (0.42 + random() * 0.4));
    const failed = Math.round(audienceSize * (status === 'failed' ? 0.12 : 0.01));
    const createdAt = new Date(now - (index + 1) * DAY_MS * 1.7).toISOString();

    return {
      id,
      name: at(NAMES, index),
      summary: at(SUMMARIES, index),
      status,
      template: at(TEMPLATES, index),
      ownerName: at(OWNERS, index),
      tags: [at(TAGS, index), at(TAGS, index + 2)],
      createdAt,
      scheduledAt:
        status === 'scheduled' ? new Date(now + DAY_MS * (1 + index * 0.3)).toISOString() : null,
      audienceSize,
      delivered,
      read,
      failed,
      recipients: buildRecipients(id, index, 8, random, now),
      timeline: [
        { id: `${id}-e1`, title: 'Рассылка создана', at: createdAt },
        {
          id: `${id}-e2`,
          title: 'Аудитория загружена',
          at: new Date(new Date(createdAt).getTime() + 3600_000).toISOString(),
        },
        ...(delivered > 0
          ? [
              {
                id: `${id}-e3`,
                title: 'Отправка запущена',
                at: new Date(new Date(createdAt).getTime() + 7200_000).toISOString(),
              },
            ]
          : []),
      ],
    };
  });
}
