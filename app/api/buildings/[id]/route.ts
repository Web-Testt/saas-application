import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Building from '@/lib/db/models/Building';
import { successResponse, errorResponse, notFoundResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/utils/responses';
import { requireAuth, requireBuildingAccess } from '@/lib/auth/middleware';
import { UserRole } from '@/lib/db/models/User';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    
    await connectDB();
    
    const building = await Building.findById(id)
      .populate('owner', 'name email')
      .populate('manager', 'name email')
      .lean();
    
    if (!building) {
      return notFoundResponse('Building not found');
    }
    
    // Check access
    if (user.role === UserRole.OWNER && building.owner._id.toString() !== user.id) {
      return forbiddenResponse('Access denied to this building');
    }
    
    if (user.role !== UserRole.OWNER) {
      requireBuildingAccess(user, id);
    }
    
    return successResponse(building);
  } catch (error) {
    console.error('Get building error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get building', 500);
  }
}
