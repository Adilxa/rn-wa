import { useLocalSearchParams } from 'expo-router';

import { RequirePermission } from '@/features/access-control';
import { CampaignSendPage } from '@/pages/campaign-send';

export default function CampaignSendRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <RequirePermission
      permissions={['campaign.send']}
      title="Отправка недоступна"
      description="Отправлять сообщения могут менеджеры и администраторы."
    >
      <CampaignSendPage campaignId={id ?? ''} />
    </RequirePermission>
  );
}
