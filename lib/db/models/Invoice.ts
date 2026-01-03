import mongoose, { Schema, Document, Model } from 'mongoose';

export enum InvoiceType {
  MAINTENANCE = 'MAINTENANCE',
  EXTRA_CHARGE = 'EXTRA_CHARGE',
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  OVERDUE = 'OVERDUE', // Informational only - NO penalties
}

export interface IInvoice extends Document {
  buildingId: mongoose.Types.ObjectId;
  flatId: mongoose.Types.ObjectId;
  invoiceNumber: string;
  type: InvoiceType;
  amount: number;
  reason: string;
  dueDate: Date;
  status: InvoiceStatus;
  createdBy: mongoose.Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    buildingId: {
      type: Schema.Types.ObjectId,
      ref: 'Building',
      required: [true, 'Building ID is required'],
    },
    flatId: {
      type: Schema.Types.ObjectId,
      ref: 'Flat',
      required: [true, 'Flat ID is required'],
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(InvoiceType),
      required: [true, 'Invoice type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: Object.values(InvoiceStatus),
      default: InvoiceStatus.PENDING,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator ID is required'],
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
InvoiceSchema.index({ buildingId: 1, flatId: 1, createdAt: -1 });
InvoiceSchema.index({ buildingId: 1, invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ status: 1 });

const Invoice: Model<IInvoice> = mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);

export default Invoice;
