import { RequirePermission } from '@/features/access-control';
import { AnalyticsPage } from '@/pages/analytics';

export default function AnalyticsRoute() {
  return (
    <RequirePermission
      permissions={['analytics.read']}
      title="Аналитика недоступна"
      description="Раздел открыт для менеджеров и администраторов."
    >
      <AnalyticsPage />
    </RequirePermission>
  );
}
