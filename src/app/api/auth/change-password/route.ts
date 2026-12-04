import { NextResponse, type NextRequest } from 'next/server';
import { getAdminFromRequest, hashPassword, verifyPassword } from '@/server/auth';
import { handleApiError, unauthorized, jsonError } from '@/server/api';
import { getDb } from '@/server/mongodb';
import { changePasswordInputSchema } from '@/server/validation';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();

    const input = changePasswordInputSchema.parse(await request.json());
    const db = await getDb();
    const user = await db.collection('admin_users').findOne({ email: admin.email });
    if (!user || !(await verifyPassword(input.currentPassword, user.passwordHash))) {
      return jsonError('Current password is incorrect', 400);
    }

    await db.collection('admin_users').updateOne(
      { email: admin.email },
      { $set: { passwordHash: await hashPassword(input.newPassword), passwordChangedAt: new Date(), updatedAt: new Date() } }
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
