import mongoose, { Schema, Document, Model } from 'mongoose';

export enum ComplaintCategory {
  MAINTENANCE = 'MAINTENANCE',
  PEST = 'PEST',
  NOISE = 'NOISE',
  WATER = 'WATER',
  ELECTRICITY = 'ELECTRICITY',
  OTHER = 'OTHER',
}

export enum ComplaintStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export interface IComplaint extends Document {
  buildingId: mongoose.Types.ObjectId;
  flatId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  attachments?: string[];
  createdBy: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>(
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
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: Object.values(ComplaintCategory),
      required: [true, 'Category is required'],
    },
    status: {
      type: String,
      enum: Object.values(ComplaintStatus),
      default: ComplaintStatus.OPEN,
    },
    attachments: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator ID is required'],
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ComplaintSchema.index({ buildingId: 1, status: 1, createdAt: -1 });
ComplaintSchema.index({ flatId: 1 });
ComplaintSchema.index({ assignedTo: 1 });

const Complaint: Model<IComplaint> = mongoose.models.Complaint || mongoose.model<IComplaint>('Complaint', ComplaintSchema);

export default Complaint;
