import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { UserRole } from '@/lib/db/models/User';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Redirect to role-specific dashboard
  switch (session.user.role) {
    case UserRole.OWNER:
      redirect('/dashboard/owner');
    case UserRole.MANAGER:
      redirect('/dashboard/manager');
    case UserRole.RESIDENT:
      redirect('/dashboard/resident');
    case UserRole.VENDOR:
      redirect('/dashboard/vendor');
    default:
      redirect('/login');
  }
}
