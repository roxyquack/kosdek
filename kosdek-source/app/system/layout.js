import { requireRole } from '@/lib/auth';
import { StaffLayout } from '@/app/ui/staff';

export const metadata = { title: 'System management' };

export default async function SystemLayout({ children }) {
  await requireRole('SYSTEM_TEAM', '/system');
  return <StaffLayout system>{children}</StaffLayout>;
}
