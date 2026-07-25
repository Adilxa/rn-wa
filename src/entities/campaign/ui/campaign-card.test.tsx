import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/shared/testing';

import { type Campaign } from '../model/types';

import { CampaignCard } from './campaign-card';

const campaign: Campaign = {
  id: 'cmp_001',
  name: 'Чёрная пятница — напоминание',
  summary: 'Сегмент активных клиентов за последние 30 дней',
  status: 'running',
  template: 'Здравствуйте, {name}!',
  ownerName: 'Айгуль Т.',
  tags: ['промо', 'реактивация'],
  createdAt: new Date(Date.now() - 3_600_000).toISOString(),
  scheduledAt: null,
  audienceSize: 1000,
  delivered: 620,
  read: 300,
  failed: 10,
};

describe('CampaignCard', () => {
  it('показывает название и статус', async () => {
    await renderWithProviders(<CampaignCard campaign={campaign} />);

    expect(screen.getByText(campaign.name)).toBeOnTheScreen();
    expect(screen.getByText('Идёт отправка')).toBeOnTheScreen();
  });

  it('показывает объём доставки', async () => {
    await renderWithProviders(<CampaignCard campaign={campaign} />);

    expect(screen.getByText(/620 из 1 000/)).toBeOnTheScreen();
  });

  it('вызывает onPress с рассылкой', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<CampaignCard campaign={campaign} onPress={onPress} />);

    await fireEvent.press(screen.getByTestId('campaign-card-cmp_001'));

    expect(onPress).toHaveBeenCalledWith(campaign);
  });

  it('вызывает onLongPress', async () => {
    const onLongPress = jest.fn();
    await renderWithProviders(<CampaignCard campaign={campaign} onLongPress={onLongPress} />);

    await fireEvent(screen.getByTestId('campaign-card-cmp_001'), 'longPress');

    expect(onLongPress).toHaveBeenCalledWith(campaign);
  });

  it('доступен для скринридера с описанием статуса', async () => {
    await renderWithProviders(<CampaignCard campaign={campaign} />);

    expect(
      screen.getByLabelText(`Рассылка ${campaign.name}, статус Идёт отправка`),
    ).toBeOnTheScreen();
  });

  it('не падает на пустой аудитории', async () => {
    await renderWithProviders(
      <CampaignCard campaign={{ ...campaign, audienceSize: 0, delivered: 0 }} />,
    );

    expect(screen.getByText(/0 из 0/)).toBeOnTheScreen();
  });
});
