import { type StatusTone } from '@/shared/ui';

import { type Campaign, type CampaignRecipientStatus, type CampaignStatus } from './types';

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Черновик',
  scheduled: 'Запланирована',
  running: 'Идёт отправка',
  completed: 'Завершена',
  failed: 'Ошибка',
  archived: 'В архиве',
};

export const CAMPAIGN_STATUS_TONES: Record<CampaignStatus, StatusTone> = {
  draft: 'neutral',
  scheduled: 'info',
  running: 'warning',
  completed: 'success',
  failed: 'danger',
  archived: 'neutral',
};

export const RECIPIENT_STATUS_LABELS: Record<CampaignRecipientStatus, string> = {
  pending: 'Ожидает',
  queued: 'В очереди',
  delivered: 'Доставлено',
  read: 'Прочитано',
  failed: 'Ошибка',
};

export const RECIPIENT_STATUS_TONES: Record<CampaignRecipientStatus, StatusTone> = {
  pending: 'neutral',
  queued: 'info',
  delivered: 'success',
  read: 'success',
  failed: 'danger',
};

export function deliveryProgress(campaign: Campaign): number {
  if (campaign.audienceSize <= 0) return 0;
  return Math.min(1, campaign.delivered / campaign.audienceSize);
}

export function readRate(campaign: Campaign): number {
  if (campaign.delivered <= 0) return 0;
  return Math.min(1, campaign.read / campaign.delivered);
}

export function isCampaignEditable(campaign: Campaign): boolean {
  return campaign.status !== 'archived' && campaign.status !== 'completed';
}
