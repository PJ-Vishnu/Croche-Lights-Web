import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { getDb } from '@/server/mongodb';
import { settingsInputSchema } from '@/server/validation';

export async function PUT(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const input = settingsInputSchema.parse(await request.json());
    const db = await getDb();

    await db.collection<any>('settings').updateOne(
      { _id: 'contact' },
      { $set: { ...input, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    const updated = await db.collection<any>('settings').findOne({ _id: 'contact' });
    return NextResponse.json(serializeDocument(updated!));
  } catch (error) {
    return handleApiError(error);
  }
}
