import connectDB from '../db/connect';
import Invoice, { InvoiceStatus } from '../db/models/Invoice';
import Payment from '../db/models/Payment';

/**
 * ISLAMIC FINANCE PRINCIPLE: NO INTEREST, NO PENALTIES
 * This helper applies payments using FIFO (First In, First Out) logic
 * with NO interest calculations or late fees.
 */

export interface PaymentApplication {
  invoiceId: string;
  amountApplied: number;
  remainingBalance: number;
  newStatus: InvoiceStatus;
}

/**
 * Calculate the outstanding balance for an invoice
 * Simple subtraction: amount - total payments (NO interest/penalties)
 */
export async function calculateInvoiceBalance(invoiceId: string): Promise<number> {
  await connectDB();
  
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) {
    throw new Error('Invoice not found');
  }
  
  const payments = await Payment.find({ invoiceId });
  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  
  // Simple calculation: original amount minus payments (NO PENALTIES OR INTEREST)
  return Math.max(0, invoice.amount - totalPaid);
}

/**
 * Apply a payment to invoices using FIFO logic
 * If payment exceeds invoice amount, credit is applied to next unpaid invoice
 */
export async function applyPaymentToInvoices(
  flatId: string,
  buildingId: string,
  paymentAmount: number
): Promise<PaymentApplication[]> {
  await connectDB();
  
  const applications: PaymentApplication[] = [];
  let remainingPayment = paymentAmount;
  
  // Get all unpaid/partially paid invoices for this flat (oldest first - FIFO)
  const invoices = await Invoice.find({
    flatId,
    buildingId,
    status: { $in: [InvoiceStatus.PENDING, InvoiceStatus.PARTIALLY_PAID, InvoiceStatus.OVERDUE] },
  }).sort({ createdAt: 1 }); // Oldest first
  
  for (const invoice of invoices) {
    if (remainingPayment <= 0) break;
    
    const balance = await calculateInvoiceBalance(invoice._id.toString());
    
    if (balance > 0) {
      const amountToApply = Math.min(remainingPayment, balance);
      const newBalance = balance - amountToApply;
      
      let newStatus: InvoiceStatus;
      if (newBalance === 0) {
        newStatus = InvoiceStatus.PAID;
      } else if (amountToApply > 0) {
        newStatus = InvoiceStatus.PARTIALLY_PAID;
      } else {
        newStatus = invoice.status;
      }
      
      applications.push({
        invoiceId: invoice._id.toString(),
        amountApplied: amountToApply,
        remainingBalance: newBalance,
        newStatus,
      });
      
      remainingPayment -= amountToApply;
    }
  }
  
  return applications;
}

/**
 * Update invoice status based on payments
 * NO PENALTIES - status is purely informational
 */
export async function updateInvoiceStatus(invoiceId: string): Promise<void> {
  await connectDB();
  
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) return;
  
  const balance = await calculateInvoiceBalance(invoiceId);
  
  let newStatus: InvoiceStatus;
  if (balance === 0) {
    newStatus = InvoiceStatus.PAID;
  } else if (balance < invoice.amount) {
    newStatus = InvoiceStatus.PARTIALLY_PAID;
  } else if (new Date() > invoice.dueDate && balance > 0) {
    // Overdue is informational only - NO PENALTIES APPLIED
    newStatus = InvoiceStatus.OVERDUE;
  } else {
    newStatus = InvoiceStatus.PENDING;
  }
  
  if (invoice.status !== newStatus) {
    invoice.status = newStatus;
    await invoice.save();
  }
}

/**
 * Get total outstanding balance for a flat
 * Simple sum of unpaid amounts (NO INTEREST OR PENALTIES)
 */
export async function getTotalOutstanding(flatId: string): Promise<{
  totalCharged: number;
  totalPaid: number;
  outstanding: number;
}> {
  await connectDB();
  
  const invoices = await Invoice.find({ flatId });
  const totalCharged = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  
  const payments = await Payment.find({ flatId });
  const totalPaid = payments.reduce((sum, pay) => sum + pay.amount, 0);
  
  // Clean math: charged - paid (NO PENALTIES)
  const outstanding = Math.max(0, totalCharged - totalPaid);
  
  return {
    totalCharged,
    totalPaid,
    outstanding,
  };
}
