import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, notFound, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const db = await getDb();
    const category = await db.collection('categories').findOne({ slug });
    if (!category) return notFound('Category not found');
    return NextResponse.json(serializeDocument(category));
  } catch (error) {
    return handleApiError(error);
  }
}
