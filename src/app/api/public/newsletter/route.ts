import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, jsonError, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';
import { newsletterInputSchema } from '@/server/validation';

export async function POST(request: NextRequest) {
  try {
    const input = newsletterInputSchema.parse(await request.json());
    const email = input.email.trim().toLowerCase();
    const db = await getDb();
    const collection = db.collection('newsletter_subscribers');
    const existing = await collection.findOne({ email });

    if (existing) {
      return jsonError('This email is already subscribed.', 409);
    }

    const document = {
      email,
      subscribedAt: new Date(),
      createdAt: new Date(),
    };
    const result = await collection.insertOne(document);
    return NextResponse.json(serializeDocument({ ...document, _id: result.insertedId }), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
