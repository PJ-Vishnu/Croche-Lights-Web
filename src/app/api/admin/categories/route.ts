import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, jsonError, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { getDb } from '@/server/mongodb';
import { categoryInputSchema } from '@/server/validation';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();

    const input = categoryInputSchema.parse(await request.json());
    const db = await getDb();
    const collection = db.collection('categories');
    const existing = await collection.findOne({ slug: input.slug });
    if (existing) return jsonError('A category with this slug already exists.', 409);

    const document = {
      ...input,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await collection.insertOne(document);
    return NextResponse.json(serializeDocument({ ...document, _id: result.insertedId }), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
