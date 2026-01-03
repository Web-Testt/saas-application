import connectDB from '../db/connect';
import AuditLog, { AuditAction } from '../db/models/AuditLog';
import mongoose from 'mongoose';

export interface AuditLogData {
  buildingId: string | mongoose.Types.ObjectId;
  action: AuditAction;
  entityType: string;
  entityId: string | mongoose.Types.ObjectId;
  changedBy: string | mongoose.Types.ObjectId;
  previousValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  reason?: string;
}

export async function createAuditLog(data: AuditLogData): Promise<void> {
  try {
    await connectDB();
    
    await AuditLog.create({
      buildingId: data.buildingId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      changedBy: data.changedBy,
      previousValues: data.previousValues,
      newValues: data.newValues,
      reason: data.reason,
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw - audit logging failure should not break the main operation
  }
}

export async function getAuditLogs(
  buildingId: string,
  options?: {
    entityType?: string;
    entityId?: string;
    limit?: number;
    skip?: number;
  }
) {
  await connectDB();
  
  const query: Record<string, unknown> = { buildingId };
  
  if (options?.entityType) {
    query.entityType = options.entityType;
  }
  
  if (options?.entityId) {
    query.entityId = options.entityId;
  }
  
  return await AuditLog.find(query)
    .populate('changedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(options?.limit ?? 100)
    .skip(options?.skip ?? 0)
    .lean();
}
