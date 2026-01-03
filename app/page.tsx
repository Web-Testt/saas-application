import Link from 'next/link';
import { Button } from '@/lib/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Building ERP System
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Islamic Finance Compliant • Transparent • Auditable
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card>
            <CardHeader>
              <CardTitle>Zero Interest</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Fully Shariah-compliant system with no interest calculations or late payment penalties.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Complete Transparency</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Every transaction is logged with immutable audit trails for full financial transparency.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Role-Based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Secure RBAC for owners, managers, residents, and vendors with appropriate permissions.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>Everything you need to manage your building</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">For Building Owners</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>✓ Financial overview and reports</li>
                  <li>✓ Outstanding balance tracking</li>
                  <li>✓ Complete audit logs</li>
                  <li>✓ Multi-building management</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">For Managers</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>✓ Create and manage invoices</li>
                  <li>✓ Record payments</li>
                  <li>✓ Handle complaints</li>
                  <li>✓ Flat management</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">For Residents</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>✓ View invoices and dues</li>
                  <li>✓ Payment history</li>
                  <li>✓ Submit complaints</li>
                  <li>✓ Track complaint status</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Islamic Finance</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>✓ No interest calculations</li>
                  <li>✓ No late payment penalties</li>
                  <li>✓ Ethical payment reminders</li>
                  <li>✓ Transparent pricing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-sm text-gray-500">
            Built with Next.js 16, MongoDB, and Auth.js
          </p>
        </div>
      </div>
    </div>
  );
}
