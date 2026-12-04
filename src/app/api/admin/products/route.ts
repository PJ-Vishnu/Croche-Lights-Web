import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, jsonError, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { getDb } from '@/server/mongodb';
import { productInputSchema } from '@/server/validation';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();

    const input = productInputSchema.parse(await request.json());
    const db = await getDb();
    const collection = db.collection('products');
    const existing = await collection.findOne({ slug: input.slug });
    if (existing) return jsonError('A product with this slug already exists.', 409);

    const document = {
      ...input,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await collection.insertOne(document);
    return NextResponse.json(serializeDocument({ ...document, _id: result.insertedId }), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
