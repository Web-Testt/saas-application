import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFlat extends Document {
  buildingId: mongoose.Types.ObjectId;
  flatNumber: string;
  resident?: mongoose.Types.ObjectId;
  ownerName: string;
  contactPhone: string;
  createdAt: Date;
  updatedAt: Date;
}

const FlatSchema = new Schema<IFlat>(
  {
    buildingId: {
      type: Schema.Types.ObjectId,
      ref: 'Building',
      required: [true, 'Building ID is required'],
    },
    flatNumber: {
      type: String,
      required: [true, 'Flat number is required'],
      trim: true,
    },
    resident: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    ownerName: {
      type: String,
      required: [true, 'Owner name is required'],
      trim: true,
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index for buildingId and flatNumber
FlatSchema.index({ buildingId: 1, flatNumber: 1 }, { unique: true });
FlatSchema.index({ resident: 1 });

const Flat: Model<IFlat> = mongoose.models.Flat || mongoose.model<IFlat>('Flat', FlatSchema);

export default Flat;
