import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db/connect';
import User, { UserRole } from '@/lib/db/models/User';
import { registerSchema } from '@/lib/validation/schemas';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses';
import { createAuditLog } from '@/lib/utils/logger';
import { AuditAction } from '@/lib/db/models/AuditLog';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error.format());
    }
    
    const { email, password, name, role, buildingId, flatId, phone } = validation.data;
    
    await connectDB();
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse('User with this email already exists', 400);
    }
    
    // For OWNER role, create a building first if not provided
    const finalBuildingId = buildingId;
    
    // For non-OWNER roles, buildingId is required
    if (role !== UserRole.OWNER && !buildingId) {
      return errorResponse('Building ID is required for non-owner users', 400);
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role,
      buildingId: finalBuildingId,
      flatId,
      phone,
      verified: false,
      archived: false,
    });
    
    // Create audit log if building exists
    if (finalBuildingId) {
      await createAuditLog({
        buildingId: finalBuildingId,
        action: AuditAction.USER_CREATED,
        entityType: 'User',
        entityId: user._id,
        changedBy: user._id,
        newValues: {
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    }
    
    // Return user without password
    const userResponse = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      buildingId: user.buildingId?.toString(),
      flatId: user.flatId?.toString(),
    };
    
    return successResponse(userResponse, 'User registered successfully', 201);
  } catch (error) {
    console.error('Registration error:', error);
    const message = error instanceof Error ? error.message : 'Failed to register user';
    return errorResponse(message, 500);
  }
}
