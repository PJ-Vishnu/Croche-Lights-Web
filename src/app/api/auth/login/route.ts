import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, serializeDocument } from '@/server/api';
import { adminSessionCookieOptions, createAdminToken, verifyPassword } from '@/server/auth';
import { getDb } from '@/server/mongodb';
import { loginInputSchema } from '@/server/validation';

export async function POST(request: NextRequest) {
  try {
    const input = loginInputSchema.parse(await request.json());
    const email = input.email.trim().toLowerCase();
    const db = await getDb();
    const user = await db.collection('admin_users').findOne({ email });

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const admin = serializeDocument(user);
    const token = await createAdminToken({ id: admin.id, email: admin.email });
    const response = NextResponse.json({ user: { id: admin.id, email: admin.email } });
    response.cookies.set('croche_lights_admin', token, adminSessionCookieOptions);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
