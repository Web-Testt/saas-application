import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Complaint from '@/lib/db/models/Complaint';
import { createComplaintSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requireAuth, requireBuildingAccess } from '@/lib/auth/middleware';
import { UserRole } from '@/lib/db/models/User';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    const body = await request.json();
    
    // Validate input
    const validation = createComplaintSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { buildingId, flatId, title, description, category, attachments } = validation.data;
    
    requireBuildingAccess(user, buildingId);
    
    await connectDB();
    
    // Create complaint
    const complaint = await Complaint.create({
      buildingId,
      flatId,
      title,
      description,
      category,
      attachments: attachments || [],
      createdBy: user.id,
    });
    
    return successResponse(
      {
        id: complaint._id.toString(),
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        status: complaint.status,
        createdAt: complaint.createdAt,
      },
      'Complaint created successfully',
      201
    );
  } catch (error) {
    console.error('Create complaint error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to create complaint', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    const flatId = searchParams.get('flatId');
    const status = searchParams.get('status');
    
    await connectDB();
    
    const query: Record<string, unknown> = {};
    
    // Role-based filtering
    if (user.role === UserRole.OWNER || user.role === UserRole.MANAGER) {
      if (buildingId) {
        requireBuildingAccess(user, buildingId);
        query.buildingId = buildingId;
      } else if (user.buildingId) {
        query.buildingId = user.buildingId;
      }
    } else if (user.role === UserRole.RESIDENT) {
      if (user.flatId) {
        query.flatId = user.flatId;
      } else {
        return successResponse([]);
      }
    } else if (user.role === UserRole.VENDOR) {
      query.assignedTo = user.id;
    }
    
    if (flatId) {
      query.flatId = flatId;
    }
    
    if (status) {
      query.status = status;
    }
    
    const complaints = await Complaint.find(query)
      .populate('flatId', 'flatNumber')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    return successResponse(complaints);
  } catch (error) {
    console.error('Get complaints error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get complaints', 500);
  }
}
