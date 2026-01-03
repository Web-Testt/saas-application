import { auth } from '@/lib/auth/auth';
import { successResponse, unauthorizedResponse } from '@/lib/utils/responses';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return unauthorizedResponse('No active session');
    }
    
    return successResponse(session);
  } catch (error) {
    console.error('Session error:', error);
    return unauthorizedResponse('Failed to get session');
  }
}
