export { auth as middleware } from './lib/auth/auth';

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/invoices/:path*',
    '/api/payments/:path*',
    '/api/complaints/:path*',
    '/api/buildings/:path*',
    '/api/reports/:path*',
  ],
};
