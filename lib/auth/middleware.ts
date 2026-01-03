import { auth } from './auth';
import { UserRole } from '../db/models';
import { hasPermission } from './constants';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  buildingId?: string;
  flatId?: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  
  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id!,
    email: session.user.email!,
    name: session.user.name!,
    role: session.user.role as UserRole,
    buildingId: session.user.buildingId,
    flatId: session.user.flatId,
  };
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  
  if (!roles.includes(user.role)) {
    throw new Error('Forbidden: Insufficient permissions');
  }
  
  return user;
}

export async function requirePermission(
  permission: Parameters<typeof hasPermission>[1]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  
  if (!hasPermission(user.role, permission)) {
    throw new Error('Forbidden: Insufficient permissions');
  }
  
  return user;
}

export function checkBuildingAccess(user: AuthenticatedUser, buildingId: string): boolean {
  // OWNER role can access any building they own (checked elsewhere)
  // Other roles must match their assigned building
  if (user.role === UserRole.OWNER) {
    return true; // Will be validated against actual ownership in route handlers
  }
  
  return user.buildingId === buildingId;
}

export function requireBuildingAccess(user: AuthenticatedUser, buildingId: string): void {
  if (!checkBuildingAccess(user, buildingId)) {
    throw new Error('Forbidden: Access denied to this building');
  }
}
