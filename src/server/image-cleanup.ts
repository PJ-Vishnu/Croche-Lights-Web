import { destroyImage } from '@/server/cloudinary';
import type { ImageAsset } from '@/lib/types';

export async function cleanupRemovedImages(previous: ImageAsset[] | undefined, next: ImageAsset[] | undefined) {
  const nextIds = new Set((next || []).map((image) => image.publicId));
  const removed = (previous || []).filter((image) => !nextIds.has(image.publicId));
  const results = await Promise.allSettled(removed.map((image) => destroyImage(image.publicId)));
  results.forEach((result) => {
    if (result.status === 'rejected') console.error('Cloudinary cleanup failed:', result.reason);
  });
}
