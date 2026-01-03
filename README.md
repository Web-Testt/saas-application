# Building ERP - Islamic Finance Compliant SaaS

A production-grade, Shariah-compliant Residential Building Micro-ERP system built with Next.js 16, MongoDB, and Auth.js.

## 🌟 Key Features

### Islamic Finance Principles (MANDATORY)
- ✅ **NO interest calculations** anywhere in the codebase
- ✅ **NO late payment penalties** or fee escalation
- ✅ **NO compounding charges** or hidden fees
- ✅ **Transparent pricing** - fixed maintenance charges only
- ✅ **Ethical reminders** - informational overdue status without penalties
- ✅ **Complete audit trail** - immutable logs for all financial transactions

### Core Functionality
- **Multi-tenant Building Management** - Single building scope per deployment
- **RBAC (Role-Based Access Control)** - Owner, Manager, Resident, Vendor roles
- **Invoice Management** - Maintenance charges and extra charges with approval
- **Payment Processing** - FIFO logic, partial payments, overpayment credits
- **Complaint System** - Resident complaints with vendor assignment
- **Financial Reports** - Outstanding balances, monthly summaries, audit logs
- **Dark Mode Support** - Built-in with Tailwind CSS

## 🏗️ Tech Stack

- **Framework**: Next.js 16.0.7 (App Router, Server Components, Server Actions)
- **Language**: TypeScript (strict mode)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Auth.js (NextAuth v5) with email/password
- **UI**: Tailwind CSS 4 + Shadcn/UI components
- **Validation**: Zod schemas
- **Deployment**: Vercel-ready

## 📦 Installation

### Prerequisites
- Node.js 20+ 
- MongoDB instance (local or MongoDB Atlas)
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd building-erp-saas
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/building-erp

# Auth.js (generate secret with: openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Deployment
NEXT_PUBLIC_API_URL=http://localhost:3000
```

4. **Run development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🚀 Deployment

### Vercel (Recommended)

1. **Push code to GitHub/GitLab/Bitbucket**

2. **Import project to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your repository
   - Vercel will auto-detect Next.js

3. **Set environment variables in Vercel**
   - Add all variables from `.env.example`
   - Generate a strong `NEXTAUTH_SECRET`
   - Set `NEXTAUTH_URL` to your production domain

4. **Deploy**
   ```bash
   npm run build
   vercel deploy --prod
   ```

### Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas account
2. Create a new cluster (free tier available)
3. Create a database user with read/write permissions
4. Whitelist your IP (or 0.0.0.0/0 for Vercel)
5. Copy the connection string to `MONGODB_URI`

## 📚 Project Structure

```
building-erp-saas/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── buildings/            # Building management
│   │   ├── invoices/             # Invoice CRUD
│   │   ├── payments/             # Payment recording
│   │   └── reports/              # Financial reports
│   ├── dashboard/                # Dashboard pages
│   │   ├── owner/                # Owner dashboard
│   │   ├── manager/              # Manager dashboard
│   │   ├── resident/             # Resident dashboard
│   │   └── vendor/               # Vendor dashboard
│   ├── login/                    # Login page
│   ├── register/                 # Registration page
│   └── layout.tsx                # Root layout
├── lib/                          # Core logic
│   ├── auth/                     # Auth.js config + RBAC
│   ├── db/                       # Database models & connection
│   │   └── models/               # Mongoose schemas
│   ├── validation/               # Zod schemas
│   ├── utils/                    # Helpers (payment, logger, etc.)
│   └── components/               # Reusable UI components
├── types/                        # TypeScript type definitions
├── middleware.ts                 # Next.js middleware (auth)
├── .env.example                  # Environment template
└── README.md                     # This file
```

## 🔐 Authentication

### Roles & Permissions

| Role      | Permissions |
|-----------|-------------|
| **OWNER** | Full access to building financials, approve charges, view audit logs |
| **MANAGER** | Create invoices, record payments, manage complaints, manage flats |
| **RESIDENT** | View own invoices, submit complaints, view payment history |
| **VENDOR** | View assigned work orders, update complaint status |

### Registration Flow

1. User registers with email/password
2. Owner role automatically gets building creation access
3. Non-owner roles require a valid `buildingId` during registration
4. Manager creates additional users (residents, vendors) via dashboard

## 💰 Islamic Finance Logic

### Prohibited Operations
```typescript
// ❌ NEVER DO THIS
function calculateInterest(amount: number, days: number) { ... }
function applyLateFee(invoice: Invoice) { ... }
function compoundCharges(balance: number) { ... }
```

### Allowed Operations
```typescript
// ✅ CORRECT - Simple math, no penalties
const outstanding = invoice.amount - totalPayments;

// ✅ CORRECT - Informational status
if (new Date() > invoice.dueDate && outstanding > 0) {
  invoice.status = InvoiceStatus.OVERDUE; // Informational only
}
```

### Payment Application (FIFO)
1. Payments are applied to oldest unpaid invoice first
2. Partial payments are allowed without penalty
3. Overpayments are credited to next invoice
4. Status updates are purely informational

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - Auth.js handler (login/logout)
- `GET /api/auth/session` - Get current session

### Buildings
- `POST /api/buildings` - Create building (OWNER)
- `GET /api/buildings` - List buildings
- `GET /api/buildings/:id` - Get building details
- `POST /api/buildings/:id/flats` - Add flat
- `GET /api/buildings/:id/flats` - List flats

### Invoices
- `POST /api/invoices` - Create invoice (MANAGER+)
- `GET /api/invoices` - List invoices (filtered by role)

### Payments
- `POST /api/payments` - Record payment (MANAGER+)
- `GET /api/payments` - List payments

### Reports
- `GET /api/reports/outstanding` - Outstanding balances report
- `GET /api/reports/audit-logs` - Audit trail (OWNER only)

## 🧪 Testing

```bash
# Type checking
npm run build

# Linting
npm run lint
```

## 📝 Database Schemas

### Key Collections
- **users** - Authentication and role management
- **buildings** - Building details and maintenance charges
- **flats** - Individual flat information
- **invoices** - Maintenance and extra charges
- **payments** - Payment records with proof
- **auditLogs** - Immutable transaction history
- **complaints** - Resident complaints and work orders

See `/lib/db/models/` for detailed schemas.

## 🔒 Security

- ✅ Server-side RBAC on all routes
- ✅ Zod validation on all inputs
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT session with secure cookies
- ✅ Immutable audit logs
- ✅ Building access verification
- ✅ No sensitive data in URLs

## 🤝 Contributing

This is a production-grade MVP. When contributing:

1. **Islamic Finance**: Never add interest/penalty logic
2. **Audit Logs**: Log all financial transactions
3. **RBAC**: Always check permissions server-side
4. **Validation**: Use Zod schemas for all inputs
5. **TypeScript**: Maintain strict mode compliance

## 📄 License

MIT License - See LICENSE file for details

## 🆘 Support

For issues or questions:
- Open a GitHub issue
- Check the `/lib/auth/middleware.ts` for RBAC examples
- Review `/lib/utils/payment-helper.ts` for payment logic

## ✨ Credits

Built with:
- [Next.js](https://nextjs.org)
- [MongoDB](https://www.mongodb.com)
- [Auth.js](https://authjs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Shadcn/UI](https://ui.shadcn.com)

---

**Note**: This system is designed with Islamic finance principles at its core. Any modifications must preserve the zero-interest, zero-penalty architecture.
