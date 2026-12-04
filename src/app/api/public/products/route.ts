import { NextResponse, type NextRequest } from 'next/server';
import type { Sort } from 'mongodb';
import { handleApiError, paginated, parsePagination, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const { page, limit, skip } = parsePagination(url, 9, 100);
    const filter: Record<string, unknown> = {};

    const category = url.searchParams.get('category');
    if (category && category !== 'all') filter.category = category;
    if (url.searchParams.get('featured') === 'true') filter.featured = true;

    const sortParam = url.searchParams.get('sort') || 'name-asc';
    const sort: Sort =
      sortParam === 'name-desc' ? { name: -1 } :
      sortParam === 'price-asc' ? { price: 1, name: 1 } :
      sortParam === 'price-desc' ? { price: -1, name: 1 } :
      sortParam === 'views-desc' ? { views: -1, name: 1 } :
      sortParam === 'newest' ? { createdAt: -1, name: 1 } :
      { name: 1 };

    const db = await getDb();
    const [documents, total] = await Promise.all([
      db.collection('products').find(filter).sort(sort).skip(skip).limit(limit).toArray(),
      db.collection('products').countDocuments(filter),
    ]);

    return NextResponse.json(paginated(documents.map(serializeDocument), total, page, limit));
  } catch (error) {
    return handleApiError(error);
  }
}
