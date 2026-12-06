import { requireRole } from '@/lib/auth';
import { StaffLayout } from '@/app/ui/staff';
export const metadata = { title: 'Admin dashboard' };
export default async function AdminLayout({ children }) {
  await requireRole('ADMIN', '/admin');
  return <StaffLayout>{children}</StaffLayout>;
}
