import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { destroyImage } from '@/server/cloudinary';

const inputSchema = z.object({ publicId: z.string().min(1) });

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const input = inputSchema.parse(await request.json());
    const result = await destroyImage(input.publicId);
    return NextResponse.json({ result });
  } catch (error) {
    return handleApiError(error);
  }
}
