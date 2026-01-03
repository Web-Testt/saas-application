import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';
import { UserRole } from '@/lib/db/models/User';

export default async function ResidentDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.RESIDENT) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Resident Dashboard</h2>
        <p className="text-gray-600">Welcome back, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Pending Dues</CardDescription>
            <CardTitle className="text-2xl">$0</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Open Complaints</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Actions</CardTitle>
          <CardDescription>Manage your flat</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="/dashboard/resident/invoices"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">View My Invoices</h3>
            <p className="text-sm text-gray-600">See all your maintenance charges and payments</p>
          </a>
          <a
            href="/dashboard/resident/payments"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Payment History</h3>
            <p className="text-sm text-gray-600">View all your previous payments</p>
          </a>
          <a
            href="/dashboard/resident/complaints/new"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">Submit Complaint</h3>
            <p className="text-sm text-gray-600">Report an issue or maintenance request</p>
          </a>
          <a
            href="/dashboard/resident/complaints"
            className="block p-3 rounded-md hover:bg-gray-50 border"
          >
            <h3 className="font-semibold">My Complaints</h3>
            <p className="text-sm text-gray-600">Track status of your submitted complaints</p>
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Reminders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600">
            <p>No pending payment reminders at this time.</p>
            <p className="mt-2 text-xs italic">
              Note: We follow Islamic principles - no late fees or interest charges are applied.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
