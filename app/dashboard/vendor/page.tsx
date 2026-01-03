import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';
import { UserRole } from '@/lib/db/models/User';

export default async function VendorDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.VENDOR) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Vendor Dashboard</h2>
        <p className="text-gray-600">Welcome back, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Assigned Work Orders</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Completed Today</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Work Orders</CardTitle>
          <CardDescription>View and update assigned complaints</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="/dashboard/vendor/work-orders"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">View Assigned Work</h3>
            <p className="text-sm text-gray-600">See all complaints assigned to you</p>
          </a>
          <div className="p-3 text-sm text-gray-600 border rounded-md">
            <p>No work orders assigned at this time.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
