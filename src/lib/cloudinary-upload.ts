import { apiFetch } from '@/lib/api';
import type { ImageAsset } from '@/lib/types';

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
};

export async function uploadImageToCloudinary(file: File, folder: string): Promise<ImageAsset> {
  const signature = await apiFetch<UploadSignature>('/api/admin/uploads/signature', {
    method: 'POST',
    body: JSON.stringify({ folder }),
  });

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signature.apiKey);
  formData.append('timestamp', String(signature.timestamp));
  formData.append('signature', signature.signature);
  formData.append('folder', signature.folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.secure_url || !result?.public_id) {
    throw new Error(result?.error?.message || 'Cloudinary upload failed');
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function deleteCloudinaryImage(publicId: string) {
  await apiFetch('/api/admin/uploads/delete', {
    method: 'POST',
    body: JSON.stringify({ publicId }),
  });
}
