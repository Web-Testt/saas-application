import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Building from '@/lib/db/models/Building';
import User, { UserRole } from '@/lib/db/models/User';
import { createBuildingSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requireRole } from '@/lib/auth/middleware';
import { createAuditLog } from '@/lib/utils/logger';
import { AuditAction } from '@/lib/db/models/AuditLog';

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(UserRole.OWNER);
    
    const body = await request.json();
    
    // Validate input
    const validation = createBuildingSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { name, address, flatsCount, maintenancePerFlat } = validation.data;
    
    await connectDB();
    
    // Create building
    const building = await Building.create({
      name,
      address,
      flatsCount,
      maintenancePerFlat,
      owner: user.id,
      archived: false,
    });
    
    // Update user with building ID if they don't have one
    if (!user.buildingId) {
      await User.findByIdAndUpdate(user.id, { buildingId: building._id });
    }
    
    // Create audit log
    await createAuditLog({
      buildingId: building._id,
      action: AuditAction.BUILDING_CREATED,
      entityType: 'Building',
      entityId: building._id,
      changedBy: user.id,
      newValues: {
        name: building.name,
        address: building.address,
        flatsCount: building.flatsCount,
        maintenancePerFlat: building.maintenancePerFlat,
      },
    });
    
    return successResponse(
      {
        id: building._id.toString(),
        name: building.name,
        address: building.address,
        flatsCount: building.flatsCount,
        maintenancePerFlat: building.maintenancePerFlat,
      },
      'Building created successfully',
      201
    );
  } catch (error) {
    console.error('Create building error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to create building', 500);
  }
}

export async function GET() {
  try {
    const user = await requireRole(UserRole.OWNER, UserRole.MANAGER);
    
    await connectDB();
    
    const query: Record<string, unknown> = {};
    
    if (user.role === UserRole.OWNER) {
      query.owner = user.id;
    } else {
      query._id = user.buildingId;
    }
    
    const buildings = await Building.find(query)
      .populate('owner', 'name email')
      .populate('manager', 'name email')
      .lean();
    
    return successResponse(buildings);
  } catch (error) {
    console.error('Get buildings error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get buildings', 500);
  }
}
