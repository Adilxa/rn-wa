export const CAMPAIGN_STATUSES = [
  'draft',
  'scheduled',
  'running',
  'completed',
  'failed',
  'archived',
] as const;

export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export type CampaignRecipientStatus = 'pending' | 'queued' | 'delivered' | 'read' | 'failed';

export type CampaignRecipient = {
  id: string;
  name: string;
  phone: string;
  status: CampaignRecipientStatus;
  updatedAt: string;
};

export type CampaignEvent = {
  id: string;
  title: string;
  at: string;
};

export type Campaign = {
  id: string;
  name: string;
  summary: string;
  status: CampaignStatus;
  template: string;
  ownerName: string;
  tags: string[];
  createdAt: string;
  scheduledAt: string | null;
  audienceSize: number;
  delivered: number;
  read: number;
  failed: number;
};

export type CampaignDetails = Campaign & {
  recipients: CampaignRecipient[];
  timeline: CampaignEvent[];
};

export type CampaignFilter = 'all' | 'active' | 'completed' | 'archived';

export type CampaignListParams = {
  filter?: CampaignFilter;
  search?: string;
};
