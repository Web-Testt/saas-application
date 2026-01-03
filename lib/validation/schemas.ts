import { z } from 'zod';
import { UserRole, InvoiceType, InvoiceStatus, PaymentMethod, ComplaintCategory, ComplaintStatus } from '../db/models';

// User schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.nativeEnum(UserRole),
  buildingId: z.string().optional(),
  flatId: z.string().optional(),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Building schemas
export const createBuildingSchema = z.object({
  name: z.string().min(2, 'Building name must be at least 2 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  flatsCount: z.number().min(1, 'Building must have at least 1 flat'),
  maintenancePerFlat: z.number().min(0, 'Maintenance amount cannot be negative'),
});

// Flat schemas
export const createFlatSchema = z.object({
  buildingId: z.string().min(1, 'Building ID is required'),
  flatNumber: z.string().min(1, 'Flat number is required'),
  ownerName: z.string().min(2, 'Owner name must be at least 2 characters'),
  contactPhone: z.string().min(5, 'Contact phone is required'),
  residentId: z.string().optional(),
});

// Invoice schemas
export const createInvoiceSchema = z.object({
  buildingId: z.string().min(1, 'Building ID is required'),
  flatId: z.string().min(1, 'Flat ID is required'),
  type: z.nativeEnum(InvoiceType),
  amount: z.number().positive('Amount must be positive'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
  dueDate: z.string().or(z.date()),
  notes: z.string().optional(),
});

export const updateInvoiceSchema = z.object({
  amount: z.number().positive('Amount must be positive').optional(),
  reason: z.string().min(5, 'Reason must be at least 5 characters').optional(),
  dueDate: z.string().or(z.date()).optional(),
  status: z.nativeEnum(InvoiceStatus).optional(),
  notes: z.string().optional(),
});

// Payment schemas
export const createPaymentSchema = z.object({
  invoiceId: z.string().min(1, 'Invoice ID is required'),
  amount: z.number().positive('Amount must be positive'),
  method: z.nativeEnum(PaymentMethod),
  paymentDate: z.string().or(z.date()).optional(),
  proofUrl: z.string().url().optional().or(z.literal('')),
  notes: z.string().optional(),
});

// Complaint schemas
export const createComplaintSchema = z.object({
  buildingId: z.string().min(1, 'Building ID is required'),
  flatId: z.string().min(1, 'Flat ID is required'),
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.nativeEnum(ComplaintCategory),
  attachments: z.array(z.string().url()).optional(),
});

export const updateComplaintSchema = z.object({
  status: z.nativeEnum(ComplaintStatus).optional(),
  assignedTo: z.string().optional(),
});

// Query schemas
export const invoiceQuerySchema = z.object({
  buildingId: z.string().optional(),
  flatId: z.string().optional(),
  status: z.nativeEnum(InvoiceStatus).optional(),
  type: z.nativeEnum(InvoiceType).optional(),
});

export const paymentQuerySchema = z.object({
  buildingId: z.string().optional(),
  flatId: z.string().optional(),
  invoiceId: z.string().optional(),
});

export const complaintQuerySchema = z.object({
  buildingId: z.string().optional(),
  flatId: z.string().optional(),
  status: z.nativeEnum(ComplaintStatus).optional(),
});
