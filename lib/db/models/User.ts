import mongoose, { Schema, Document, Model } from 'mongoose';

export enum UserRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  RESIDENT = 'RESIDENT',
  VENDOR = 'VENDOR',
}

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  buildingId?: mongoose.Types.ObjectId;
  flatId?: mongoose.Types.ObjectId;
  phone?: string;
  verified: boolean;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      required: [true, 'Role is required'],
    },
    buildingId: {
      type: Schema.Types.ObjectId,
      ref: 'Building',
    },
    flatId: {
      type: Schema.Types.ObjectId,
      ref: 'Flat',
    },
    phone: {
      type: String,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: false,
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
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ buildingId: 1, role: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
