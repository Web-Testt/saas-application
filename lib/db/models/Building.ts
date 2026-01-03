import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBuilding extends Document {
  name: string;
  address: string;
  flatsCount: number;
  manager?: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  maintenancePerFlat: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BuildingSchema = new Schema<IBuilding>(
  {
    name: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Building address is required'],
      trim: true,
    },
    flatsCount: {
      type: Number,
      required: [true, 'Number of flats is required'],
      min: [1, 'Building must have at least 1 flat'],
    },
    manager: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Building owner is required'],
    },
    maintenancePerFlat: {
      type: Number,
      required: [true, 'Maintenance per flat is required'],
      min: [0, 'Maintenance amount cannot be negative'],
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
BuildingSchema.index({ owner: 1 });
BuildingSchema.index({ manager: 1 });

const Building: Model<IBuilding> = mongoose.models.Building || mongoose.model<IBuilding>('Building', BuildingSchema);

export default Building;
