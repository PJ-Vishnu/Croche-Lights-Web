import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, jsonError, notFound, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { cleanupRemovedImages } from '@/server/image-cleanup';
import { getDb } from '@/server/mongodb';
import { categoryInputSchema } from '@/server/validation';
import type { ImageAsset } from '@/lib/types';

function asArray(image: ImageAsset | null | undefined) {
  return image ? [image] : [];
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const { slug } = await params;
    const input = categoryInputSchema.parse(await request.json());
    const db = await getDb();
    const collection = db.collection('categories');
    const existing = await collection.findOne({ slug });
    if (!existing) return notFound('Category not found');

    if (input.slug !== slug) {
      const conflicting = await collection.findOne({ slug: input.slug });
      if (conflicting) return jsonError('A category with this slug already exists.', 409);
    }

    await collection.updateOne({ slug }, { $set: { ...input, updatedAt: new Date() } });
    const updated = await collection.findOne({ slug: input.slug });
    await cleanupRemovedImages(asArray(existing.featuredImage as ImageAsset), asArray(input.featuredImage));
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
    const collection = db.collection('categories');
    const existing = await collection.findOne({ slug });
    if (!existing) return notFound('Category not found');

    await collection.deleteOne({ slug });
    await cleanupRemovedImages(asArray(existing.featuredImage as ImageAsset), []);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
