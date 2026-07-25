import { ApiError } from '@/shared/api';

import { campaignApi, configureCampaignApi, resetCampaignApi } from './campaign-api';

const NOW = Date.UTC(2026, 6, 25, 9, 0, 0);

beforeAll(() => {
  configureCampaignApi({ latencyMs: 0 });
});

beforeEach(() => {
  resetCampaignApi(NOW);
});

describe('campaignApi.list', () => {
  it('по умолчанию скрывает архив', async () => {
    const campaigns = await campaignApi.list();

    expect(campaigns.length).toBeGreaterThan(0);
    expect(campaigns.every((campaign) => campaign.status !== 'archived')).toBe(true);
  });

  it('возвращает только архивные при filter=archived', async () => {
    const campaigns = await campaignApi.list({ filter: 'archived' });

    expect(campaigns.length).toBeGreaterThan(0);
    expect(campaigns.every((campaign) => campaign.status === 'archived')).toBe(true);
  });

  it('фильтр active отдаёт незавершённые рассылки', async () => {
    const campaigns = await campaignApi.list({ filter: 'active' });

    expect(
      campaigns.every((campaign) => ['running', 'scheduled', 'draft'].includes(campaign.status)),
    ).toBe(true);
  });

  it('сортирует по дате создания, от новых к старым', async () => {
    const campaigns = await campaignApi.list();
    const timestamps = campaigns.map((campaign) => Date.parse(campaign.createdAt));

    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps);
  });

  it('ищет по названию без учёта регистра', async () => {
    const [first] = await campaignApi.list();
    expect(first).toBeDefined();

    const found = await campaignApi.list({ search: first!.name.toUpperCase() });

    expect(found.some((campaign) => campaign.id === first!.id)).toBe(true);
  });

  it('возвращает пустой список, если ничего не найдено', async () => {
    expect(await campaignApi.list({ search: 'абракадабра-которой-нет' })).toEqual([]);
  });

  it('не отдаёт получателей в списке', async () => {
    const [first] = await campaignApi.list();
    expect(first).not.toHaveProperty('recipients');
    expect(first).not.toHaveProperty('timeline');
  });
});

describe('campaignApi.getById', () => {
  it('возвращает детали с получателями и историей', async () => {
    const [first] = await campaignApi.list();
    const details = await campaignApi.getById(first!.id);

    expect(details.id).toBe(first!.id);
    expect(details.recipients.length).toBeGreaterThan(0);
    expect(details.timeline.length).toBeGreaterThan(0);
  });

  it('бросает ApiError 404 для неизвестного id', async () => {
    await expect(campaignApi.getById('cmp_нет')).rejects.toBeInstanceOf(ApiError);
    await expect(campaignApi.getById('cmp_нет')).rejects.toMatchObject({ status: 404 });
  });

  it('отдаёт копию, а не ссылку на хранилище', async () => {
    const [first] = await campaignApi.list();
    const details = await campaignApi.getById(first!.id);
    details.name = 'изменено локально';

    const again = await campaignApi.getById(first!.id);
    expect(again.name).not.toBe('изменено локально');
  });
});

describe('campaignApi.archive', () => {
  it('переводит рассылку в архив и убирает её из списка', async () => {
    const [first] = await campaignApi.list();
    const archived = await campaignApi.archive(first!.id);

    expect(archived.status).toBe('archived');

    const list = await campaignApi.list();
    expect(list.some((campaign) => campaign.id === first!.id)).toBe(false);

    const archivedList = await campaignApi.list({ filter: 'archived' });
    expect(archivedList.some((campaign) => campaign.id === first!.id)).toBe(true);
  });

  it('restore возвращает рассылку из архива', async () => {
    const [first] = await campaignApi.list();
    await campaignApi.archive(first!.id);
    const restored = await campaignApi.restore(first!.id);

    expect(restored.status).not.toBe('archived');
  });
});

describe('campaignApi.setRecipientStatus', () => {
  it('обновляет статус конкретного получателя', async () => {
    const [first] = await campaignApi.list();
    const details = await campaignApi.getById(first!.id);
    const recipient = details.recipients[0]!;

    const updated = await campaignApi.setRecipientStatus(first!.id, recipient.id, 'queued');
    const target = updated.recipients.find((item) => item.id === recipient.id);

    expect(target?.status).toBe('queued');
    expect(updated.recipients).toHaveLength(details.recipients.length);
  });
});
