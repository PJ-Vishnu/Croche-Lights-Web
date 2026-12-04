import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { createUploadSignature, getCloudinaryConfig } from '@/server/cloudinary';

const inputSchema = z.object({
  folder: z.string().regex(/^[a-z0-9/-]+$/i).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();

    const input = inputSchema.parse(await request.json().catch(() => ({})));
    const folder = `croche-lights/${input.folder || 'uploads'}`.replace(/[^a-z0-9/-]/gi, '-');
    const timestamp = Math.round(Date.now() / 1000);
    const params = { timestamp, folder };
    const signature = createUploadSignature(params);
    const { cloudName, apiKey } = getCloudinaryConfig();

    return NextResponse.json({ cloudName, apiKey, timestamp, folder, signature });
  } catch (error) {
    return handleApiError(error);
  }
}
