import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Flat from '@/lib/db/models/Flat';
import Building from '@/lib/db/models/Building';
import { createFlatSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requirePermission, requireBuildingAccess, requireAuth } from '@/lib/auth/middleware';
import { createAuditLog } from '@/lib/utils/logger';
import { AuditAction } from '@/lib/db/models/AuditLog';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: buildingId } = await params;
    const user = await requirePermission('canManageBuilding');
    
    requireBuildingAccess(user, buildingId);
    
    const body = await request.json();
    
    // Validate input
    const validation = createFlatSchema.safeParse({ ...body, buildingId });
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { flatNumber, ownerName, contactPhone, residentId } = validation.data;
    
    await connectDB();
    
    // Check if building exists
    const building = await Building.findById(buildingId);
    if (!building) {
      return notFoundResponse('Building not found');
    }
    
    // Check if flat number already exists in this building
    const existingFlat = await Flat.findOne({ buildingId, flatNumber });
    if (existingFlat) {
      return errorResponse('Flat number already exists in this building', 400);
    }
    
    // Create flat
    const flat = await Flat.create({
      buildingId,
      flatNumber,
      ownerName,
      contactPhone,
      resident: residentId,
    });
    
    // Create audit log
    await createAuditLog({
      buildingId,
      action: AuditAction.FLAT_CREATED,
      entityType: 'Flat',
      entityId: flat._id,
      changedBy: user.id,
      newValues: {
        flatNumber: flat.flatNumber,
        ownerName: flat.ownerName,
        contactPhone: flat.contactPhone,
      },
    });
    
    return successResponse(
      {
        id: flat._id.toString(),
        buildingId: flat.buildingId.toString(),
        flatNumber: flat.flatNumber,
        ownerName: flat.ownerName,
        contactPhone: flat.contactPhone,
        resident: flat.resident?.toString(),
      },
      'Flat created successfully',
      201
    );
  } catch (error) {
    console.error('Create flat error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to create flat', 500);
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: buildingId } = await params;
    const user = await requireAuth();
    
    requireBuildingAccess(user, buildingId);
    
    await connectDB();
    
    const flats = await Flat.find({ buildingId })
      .populate('resident', 'name email phone')
      .sort({ flatNumber: 1 })
      .lean();
    
    return successResponse(flats);
  } catch (error) {
    console.error('Get flats error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get flats', 500);
  }
}
