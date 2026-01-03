import mongoose, { Schema, Document, Model } from 'mongoose';

export enum AuditAction {
  INVOICE_CREATED = 'INVOICE_CREATED',
  PAYMENT_RECORDED = 'PAYMENT_RECORDED',
  INVOICE_APPROVED = 'INVOICE_APPROVED',
  CHARGE_MODIFIED = 'CHARGE_MODIFIED',
  USER_CREATED = 'USER_CREATED',
  FLAT_CREATED = 'FLAT_CREATED',
  BUILDING_CREATED = 'BUILDING_CREATED',
}

export interface IAuditLog extends Document {
  buildingId: mongoose.Types.ObjectId;
  action: AuditAction;
  entityType: string;
  entityId: mongoose.Types.ObjectId;
  changedBy: mongoose.Types.ObjectId;
  previousValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  reason?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    buildingId: {
      type: Schema.Types.ObjectId,
      ref: 'Building',
      required: [true, 'Building ID is required'],
    },
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: [true, 'Action is required'],
    },
    entityType: {
      type: String,
      required: [true, 'Entity type is required'],
      trim: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: [true, 'Entity ID is required'],
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Changed by user ID is required'],
    },
    previousValues: {
      type: Schema.Types.Mixed,
    },
    newValues: {
      type: Schema.Types.Mixed,
    },
    reason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Only createdAt, no updates
  }
);

// Indexes
AuditLogSchema.index({ buildingId: 1, createdAt: -1 });
AuditLogSchema.index({ entityType: 1, entityId: 1 });

// Prevent updates and deletes on audit logs (IMMUTABLE)
AuditLogSchema.pre('findOneAndUpdate', function() {
  throw new Error('Audit logs are immutable and cannot be updated');
});

AuditLogSchema.pre('findOneAndDelete', function() {
  throw new Error('Audit logs are immutable and cannot be deleted');
});

const AuditLog: Model<IAuditLog> = mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

export default AuditLog;
