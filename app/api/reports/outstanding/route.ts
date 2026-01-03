import { NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import Flat from '@/lib/db/models/Flat';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/responses';
import { requirePermission, requireBuildingAccess } from '@/lib/auth/middleware';
import { getTotalOutstanding } from '@/lib/utils/payment-helper';

export async function GET(request: NextRequest) {
  try {
    const user = await requirePermission('canViewAllFinancials');
    
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    
    if (!buildingId) {
      return errorResponse('Building ID is required', 400);
    }
    
    requireBuildingAccess(user, buildingId);
    
    await connectDB();
    
    // Get all flats in the building
    const flats = await Flat.find({ buildingId })
      .populate('resident', 'name email phone')
      .sort({ flatNumber: 1 })
      .lean();
    
    // Calculate outstanding for each flat (NO INTEREST/PENALTIES)
    const flatsWithOutstanding = await Promise.all(
      flats.map(async (flat) => {
        const financials = await getTotalOutstanding(flat._id.toString());
        return {
          flatId: flat._id.toString(),
          flatNumber: flat.flatNumber,
          ownerName: flat.ownerName,
          contactPhone: flat.contactPhone,
          resident: flat.resident,
          ...financials,
        };
      })
    );
    
    // Calculate totals
    const totals = flatsWithOutstanding.reduce(
      (acc, flat) => ({
        totalCharged: acc.totalCharged + flat.totalCharged,
        totalPaid: acc.totalPaid + flat.totalPaid,
        outstanding: acc.outstanding + flat.outstanding,
      }),
      { totalCharged: 0, totalPaid: 0, outstanding: 0 }
    );
    
    return successResponse({
      flats: flatsWithOutstanding,
      totals,
    });
  } catch (error) {
    console.error('Get outstanding report error:', error);
    if (error instanceof Error && error.message === 'Unauthorized' || error instanceof Error && error.message.includes('Forbidden')) {
      return unauthorizedResponse(error instanceof Error ? error.message : "Unauthorized");
    }
    return errorResponse(error instanceof Error ? error.message : 'Failed to get outstanding report', 500);
  }
}
