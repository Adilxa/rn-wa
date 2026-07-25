import { useLocalSearchParams } from 'expo-router';

import { CampaignDetailsPage } from '@/pages/campaign-details';

export default function CampaignDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <CampaignDetailsPage campaignId={id ?? ''} />;
}
