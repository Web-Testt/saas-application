import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Invoice, { InvoiceType } from '@/lib/db/models/Invoice';
import Flat from '@/lib/db/models/Flat';
import Building from '@/lib/db/models/Building';
import { createInvoiceSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requirePermission, requireBuildingAccess, requireAuth } from '@/lib/auth/middleware';
import { createAuditLog } from '@/lib/utils/logger';
import { AuditAction } from '@/lib/db/models/AuditLog';
import { calculateInvoiceBalance } from '@/lib/utils/payment-helper';
import { UserRole } from '@/lib/db/models/User';

export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission('canCreateInvoices');
    
    const body = await request.json();
    
    // Validate input
    const validation = createInvoiceSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { buildingId, flatId, type, amount, reason, dueDate, notes } = validation.data;
    
    requireBuildingAccess(user, buildingId);
    
    await connectDB();
    
    // Verify flat exists and belongs to building
    const flat = await Flat.findOne({ _id: flatId, buildingId });
    if (!flat) {
      return notFoundResponse('Flat not found in this building');
    }
    
    // Get building for invoice numbering
    const building = await Building.findById(buildingId);
    if (!building) {
      return notFoundResponse('Building not found');
    }
    
    // Generate invoice number
    const invoiceCount = await Invoice.countDocuments({ buildingId });
    const invoiceNumber = `INV-${building.name.substring(0, 3).toUpperCase()}-${String(invoiceCount + 1).padStart(5, '0')}`;
    
    // For EXTRA_CHARGE, reason is mandatory
    if (type === InvoiceType.EXTRA_CHARGE && !reason) {
      return errorResponse('Reason is required for extra charges', 400);
    }
    
    // Create invoice
    const invoice = await Invoice.create({
      buildingId,
      flatId,
      invoiceNumber,
      type,
      amount,
      reason,
      dueDate: new Date(dueDate),
      createdBy: user.id,
      notes,
    });
    
    // Create audit log
    await createAuditLog({
      buildingId,
      action: AuditAction.INVOICE_CREATED,
      entityType: 'Invoice',
      entityId: invoice._id,
      changedBy: user.id,
      newValues: {
        invoiceNumber: invoice.invoiceNumber,
        type: invoice.type,
        amount: invoice.amount,
        reason: invoice.reason,
        flatId: invoice.flatId.toString(),
      },
      reason: type === InvoiceType.EXTRA_CHARGE ? reason : undefined,
    });
    
    return successResponse(
      {
        id: invoice._id.toString(),
        invoiceNumber: invoice.invoiceNumber,
        buildingId: invoice.buildingId.toString(),
        flatId: invoice.flatId.toString(),
        type: invoice.type,
        amount: invoice.amount,
        reason: invoice.reason,
        dueDate: invoice.dueDate,
        status: invoice.status,
      },
      'Invoice created successfully',
      201
    );
  } catch (error) {
    console.error('Create invoice error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to create invoice', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    const flatId = searchParams.get('flatId');
    const status = searchParams.get('status');
    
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
      // Residents can only see their own flat invoices
      if (user.flatId) {
        query.flatId = user.flatId;
      } else {
        return successResponse([]);
      }
    }
    
    if (flatId) {
      query.flatId = flatId;
    }
    
    if (status) {
      query.status = status;
    }
    
    const invoices = await Invoice.find(query)
      .populate('flatId', 'flatNumber ownerName')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    // Calculate outstanding balance for each invoice (NO INTEREST/PENALTIES)
    const invoicesWithBalance = await Promise.all(
      invoices.map(async (invoice) => {
        const outstanding = await calculateInvoiceBalance(invoice._id.toString());
        return {
          ...invoice,
          outstanding,
        };
      })
    );
    
    return successResponse(invoicesWithBalance);
  } catch (error) {
    console.error('Get invoices error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get invoices', 500);
  }
}
