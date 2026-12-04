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
    const product = await db.collection('products').findOne({ slug });
    if (!product) return notFound('Product not found');
    return NextResponse.json(serializeDocument(product));
  } catch (error) {
    return handleApiError(error);
  }
}
