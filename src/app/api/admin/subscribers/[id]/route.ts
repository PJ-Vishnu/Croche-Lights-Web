import { NextResponse, type NextRequest } from 'next/server';
import { ObjectId } from 'mongodb';
import { handleApiError, notFound, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { getDb } from '@/server/mongodb';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const { id } = await params;
    if (!ObjectId.isValid(id)) return notFound('Subscriber not found');

    const db = await getDb();
    const result = await db.collection('newsletter_subscribers').deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return notFound('Subscriber not found');
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
