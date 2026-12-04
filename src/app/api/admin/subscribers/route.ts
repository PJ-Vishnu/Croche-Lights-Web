import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, paginated, parsePagination, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { getDb } from '@/server/mongodb';

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const url = new URL(request.url);
    const { page, limit, skip } = parsePagination(url, 100, 500);
    const db = await getDb();
    const collection = db.collection('newsletter_subscribers');
    const [documents, total] = await Promise.all([
      collection.find({}).sort({ subscribedAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(),
    ]);
    return NextResponse.json(paginated(documents.map(serializeDocument), total, page, limit));
  } catch (error) {
    return handleApiError(error);
  }
}
