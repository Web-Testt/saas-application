import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';
import { UserRole } from '@/lib/db/models/User';

export default async function OwnerDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.OWNER) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Owner Dashboard</h2>
        <p className="text-gray-600">Welcome back, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Total Charged</CardDescription>
            <CardTitle className="text-2xl">$0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Collected</CardDescription>
            <CardTitle className="text-2xl">$0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Outstanding</CardDescription>
            <CardTitle className="text-2xl">$0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Flats</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your building</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="/dashboard/owner/buildings"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Manage Buildings</h3>
            <p className="text-sm text-gray-600">View and manage your buildings</p>
          </a>
          <a
            href="/dashboard/owner/invoices"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Invoices</h3>
            <p className="text-sm text-gray-600">View all invoices</p>
          </a>
          <a
            href="/dashboard/owner/reports"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Financial Reports</h3>
            <p className="text-sm text-gray-600">View outstanding balances and audit logs</p>
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Islamic Finance Principles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 space-y-2">
            <p>✅ No interest charges on late payments</p>
            <p>✅ No penalties for overdue invoices</p>
            <p>✅ Transparent and ethical financial tracking</p>
            <p>✅ Complete audit trail for all transactions</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
