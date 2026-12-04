import { NextResponse, type NextRequest } from 'next/server';
import type { Sort } from 'mongodb';
import { handleApiError, paginated, parsePagination, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const { page, limit, skip } = parsePagination(url, 100, 200);
    const filter: Record<string, unknown> = {};
    if (url.searchParams.get('featured') === 'true') filter.featured = true;

    const sort: Sort = url.searchParams.get('sort') === 'newest' ? { createdAt: -1, name: 1 } : { name: 1 };
    const db = await getDb();
    const [documents, total] = await Promise.all([
      db.collection('categories').find(filter).sort(sort).skip(skip).limit(limit).toArray(),
      db.collection('categories').countDocuments(filter),
    ]);

    return NextResponse.json(paginated(documents.map(serializeDocument), total, page, limit));
  } catch (error) {
    return handleApiError(error);
  }
}
