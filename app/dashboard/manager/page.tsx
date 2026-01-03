import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';
import { UserRole } from '@/lib/db/models/User';

export default async function ManagerDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.MANAGER) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Manager Dashboard</h2>
        <p className="text-gray-600">Welcome back, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Pending Invoices</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Open Complaints</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Flats</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common management tasks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="/dashboard/manager/invoices/new"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Create Invoice</h3>
            <p className="text-sm text-gray-600">Generate a new maintenance or extra charge invoice</p>
          </a>
          <a
            href="/dashboard/manager/payments/new"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Record Payment</h3>
            <p className="text-sm text-gray-600">Record a payment received from a resident</p>
          </a>
          <a
            href="/dashboard/manager/flats"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Manage Flats</h3>
            <p className="text-sm text-gray-600">View and manage flat information</p>
          </a>
          <a
            href="/dashboard/manager/complaints"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">View Complaints</h3>
            <p className="text-sm text-gray-600">Manage resident complaints and work orders</p>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
