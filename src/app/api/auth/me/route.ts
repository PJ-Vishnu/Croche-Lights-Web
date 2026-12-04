import { NextResponse, type NextRequest } from 'next/server';
import { getAdminFromRequest } from '@/server/auth';
import { handleApiError, unauthorized } from '@/server/api';

export async function GET(request: NextRequest) {
  try {
    const user = await getAdminFromRequest(request);
    if (!user) return unauthorized();
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
