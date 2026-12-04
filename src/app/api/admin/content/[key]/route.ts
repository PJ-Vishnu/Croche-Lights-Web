import { NextResponse, type NextRequest } from 'next/server';
import { handleApiError, notFound, serializeDocument, unauthorized } from '@/server/api';
import { getAdminFromRequest } from '@/server/auth';
import { cleanupRemovedImages } from '@/server/image-cleanup';
import { getDb } from '@/server/mongodb';
import { isContentKey, validateContent } from '@/server/validation';
import type { ImageAsset } from '@/lib/types';

function imageArray(image: ImageAsset | null | undefined) {
  return image ? [image] : [];
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return unauthorized();
    const { key } = await params;
    if (!isContentKey(key)) return notFound('Content not found');

    const input = validateContent(key, await request.json());
    const db = await getDb();
    const collection = db.collection<any>('content');
    const existing = await collection.findOne({ _id: key });

    await collection.updateOne(
      { _id: key },
      { $set: { ...input, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    const updated = await collection.findOne({ _id: key });

    if (key === 'homepage_hero') {
      await cleanupRemovedImages(
        imageArray(existing?.image as ImageAsset),
        imageArray((input as { image?: ImageAsset | null }).image)
      );
    }

    return NextResponse.json(serializeDocument(updated!));
  } catch (error) {
    return handleApiError(error);
  }
}
