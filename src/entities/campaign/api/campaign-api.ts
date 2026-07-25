import { ApiError } from '@/shared/api';
import { sleep } from '@/shared/lib';

import {
  type Campaign,
  type CampaignDetails,
  type CampaignListParams,
  type CampaignRecipientStatus,
} from '../model/types';

import { buildSeedCampaigns } from './campaign-seed';

/**
 * Локальный «бэкенд» рассылок: у публичного WhatsApp API нет ресурса campaigns,
 * поэтому список и детали живут здесь, а реальная сеть используется для отправки
 * сообщений и статуса аккаунтов.
 */
type CampaignApiConfig = {
  latencyMs: number;
};

let config: CampaignApiConfig = { latencyMs: 280 };
let storage: CampaignDetails[] = buildSeedCampaigns();

export function configureCampaignApi(next: Partial<CampaignApiConfig>): void {
  config = { ...config, ...next };
}

export function resetCampaignApi(now?: number): void {
  storage = buildSeedCampaigns(now);
}

function toCampaign(details: CampaignDetails): Campaign {
  const { recipients: _recipients, timeline: _timeline, ...campaign } = details;
  return campaign;
}

function findIndex(id: string): number {
  const index = storage.findIndex((item) => item.id === id);
  if (index < 0) {
    throw new ApiError('client', 'Рассылка не найдена', 404);
  }
  return index;
}

function matchesFilter(campaign: CampaignDetails, params: CampaignListParams): boolean {
  const { filter = 'all', search = '' } = params;

  const byFilter =
    filter === 'all'
      ? campaign.status !== 'archived'
      : filter === 'active'
        ? campaign.status === 'running' ||
          campaign.status === 'scheduled' ||
          campaign.status === 'draft'
        : filter === 'completed'
          ? campaign.status === 'completed' || campaign.status === 'failed'
          : campaign.status === 'archived';

  if (!byFilter) return false;

  const query = search.trim().toLowerCase();
  if (query.length === 0) return true;

  return (
    campaign.name.toLowerCase().includes(query) ||
    campaign.summary.toLowerCase().includes(query) ||
    campaign.tags.some((tag) => tag.toLowerCase().includes(query))
  );
}

export const campaignApi = {
  async list(params: CampaignListParams = {}): Promise<Campaign[]> {
    await sleep(config.latencyMs);
    return storage
      .filter((campaign) => matchesFilter(campaign, params))
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
      .map(toCampaign);
  },

  async getById(id: string): Promise<CampaignDetails> {
    await sleep(config.latencyMs);
    const index = findIndex(id);
    return structuredCloneSafe(storage[index] as CampaignDetails);
  },

  async archive(id: string): Promise<Campaign> {
    await sleep(config.latencyMs);
    const index = findIndex(id);
    const current = storage[index] as CampaignDetails;
    const updated: CampaignDetails = { ...current, status: 'archived' };
    storage[index] = updated;
    return toCampaign(updated);
  },

  async restore(id: string): Promise<Campaign> {
    await sleep(config.latencyMs);
    const index = findIndex(id);
    const current = storage[index] as CampaignDetails;
    const updated: CampaignDetails = {
      ...current,
      status: current.delivered > 0 ? 'completed' : 'draft',
    };
    storage[index] = updated;
    return toCampaign(updated);
  },

  async setRecipientStatus(
    campaignId: string,
    recipientId: string,
    status: CampaignRecipientStatus,
  ): Promise<CampaignDetails> {
    await sleep(config.latencyMs);
    const index = findIndex(campaignId);
    const current = storage[index] as CampaignDetails;
    const recipients = current.recipients.map((recipient) =>
      recipient.id === recipientId
        ? { ...recipient, status, updatedAt: new Date().toISOString() }
        : recipient,
    );
    const updated: CampaignDetails = { ...current, recipients };
    storage[index] = updated;
    return structuredCloneSafe(updated);
  },
};

function structuredCloneSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
