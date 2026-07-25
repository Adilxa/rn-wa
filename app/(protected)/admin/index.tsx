import { RequireRole } from '@/features/access-control';
import { AdminAccountsPage } from '@/pages/admin-accounts';

export default function AdminRoute() {
  return (
    <RequireRole
      minimum="admin"
      title="Только для администраторов"
      description="Управление WhatsApp-аккаунтами доступно администраторам."
    >
      <AdminAccountsPage />
    </RequireRole>
  );
}
