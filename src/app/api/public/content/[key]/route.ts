import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, notFound, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';
import { isContentKey } from '@/server/validation';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await params;
    if (!isContentKey(key)) return notFound('Content not found');
    const db = await getDb();
    const content = await db.collection<any>('content').findOne({ _id: key });
    if (!content) return notFound('Content not found');
    return NextResponse.json(serializeDocument(content));
  } catch (error) {
    return handleApiError(error);
  }
}
