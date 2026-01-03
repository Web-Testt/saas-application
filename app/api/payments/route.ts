import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Payment from '@/lib/db/models/Payment';
import Invoice from '@/lib/db/models/Invoice';
import { createPaymentSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requirePermission, requireBuildingAccess, requireAuth } from '@/lib/auth/middleware';
import { createAuditLog } from '@/lib/utils/logger';
import { AuditAction } from '@/lib/db/models/AuditLog';
import { updateInvoiceStatus } from '@/lib/utils/payment-helper';
import { UserRole } from '@/lib/db/models/User';

export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission('canRecordPayments');
    
    const body = await request.json();
    
    // Validate input
    const validation = createPaymentSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { invoiceId, amount, method, paymentDate, proofUrl, notes } = validation.data;
    
    await connectDB();
    
    // Get invoice
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return notFoundResponse('Invoice not found');
    }
    
    requireBuildingAccess(user, invoice.buildingId.toString());
    
    // Create payment
    const payment = await Payment.create({
      buildingId: invoice.buildingId,
      invoiceId,
      flatId: invoice.flatId,
      amount,
      method,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      proofUrl,
      recordedBy: user.id,
      notes,
    });
    
    // Update invoice status
    await updateInvoiceStatus(invoiceId);
    
    // Create audit log
    await createAuditLog({
      buildingId: invoice.buildingId,
      action: AuditAction.PAYMENT_RECORDED,
      entityType: 'Payment',
      entityId: payment._id,
      changedBy: user.id,
      newValues: {
        invoiceId: payment.invoiceId.toString(),
        amount: payment.amount,
        method: payment.method,
        paymentDate: payment.paymentDate,
      },
    });
    
    return successResponse(
      {
        id: payment._id.toString(),
        invoiceId: payment.invoiceId.toString(),
        amount: payment.amount,
        method: payment.method,
        paymentDate: payment.paymentDate,
        proofUrl: payment.proofUrl,
      },
      'Payment recorded successfully',
      201
    );
  } catch (error) {
    console.error('Create payment error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to record payment', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    const flatId = searchParams.get('flatId');
    const invoiceId = searchParams.get('invoiceId');
    
    await connectDB();
    
    const query: Record<string, unknown> = {};
    
    // Role-based filtering
    if (user.role === UserRole.OWNER || user.role === UserRole.MANAGER) {
      if (buildingId) {
        requireBuildingAccess(user, buildingId);
        query.buildingId = buildingId;
      } else if (user.buildingId) {
        query.buildingId = user.buildingId;
      }
    } else if (user.role === UserRole.RESIDENT) {
      if (user.flatId) {
        query.flatId = user.flatId;
      } else {
        return successResponse([]);
      }
    }
    
    if (flatId) {
      query.flatId = flatId;
    }
    
    if (invoiceId) {
      query.invoiceId = invoiceId;
    }
    
    const payments = await Payment.find(query)
      .populate('invoiceId', 'invoiceNumber amount')
      .populate('flatId', 'flatNumber')
      .populate('recordedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    return successResponse(payments);
  } catch (error) {
    console.error('Get payments error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get payments', 500);
  }
}
