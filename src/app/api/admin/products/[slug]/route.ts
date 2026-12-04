import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, jsonError, notFound, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { cleanupRemovedImages } from '@/server/image-cleanup';
import { getDb } from '@/server/mongodb';
import { productInputSchema } from '@/server/validation';
import type { ImageAsset } from '@/lib/types';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const { slug } = await params;
    const input = productInputSchema.parse(await request.json());
    const db = await getDb();
    const collection = db.collection('products');
    const existing = await collection.findOne({ slug });
    if (!existing) return notFound('Product not found');

    if (input.slug !== slug) {
      const conflicting = await collection.findOne({ slug: input.slug });
      if (conflicting) return jsonError('A product with this slug already exists.', 409);
    }

    await collection.updateOne({ slug }, { $set: { ...input, updatedAt: new Date() } });
    const updated = await collection.findOne({ slug: input.slug });
    await cleanupRemovedImages(existing.images as ImageAsset[], input.images);
    return NextResponse.json(serializeDocument(updated!));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const { slug } = await params;
    const db = await getDb();
    const collection = db.collection('products');
    const existing = await collection.findOne({ slug });
    if (!existing) return notFound('Product not found');

    await collection.deleteOne({ slug });
    await cleanupRemovedImages(existing.images as ImageAsset[], []);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
