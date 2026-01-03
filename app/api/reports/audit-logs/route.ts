import { NextRequest } from 'next/server';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requirePermission, requireBuildingAccess } from '@/lib/auth/middleware';
import { getAuditLogs } from '@/lib/utils/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await requirePermission('canViewAuditLogs');
    
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    const entityType = searchParams.get('entityType') || undefined;
    const entityId = searchParams.get('entityId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '100');
    const skip = parseInt(searchParams.get('skip') || '0');
    
    if (!buildingId) {
      return errorResponse('Building ID is required', 400);
    }
    
    requireBuildingAccess(user, buildingId);
    
    const logs = await getAuditLogs(buildingId, {
      entityType,
      entityId,
      limit,
      skip,
    });
    
    return successResponse(logs);
  } catch (error) {
    console.error('Get audit logs error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get audit logs', 500);
  }
}
