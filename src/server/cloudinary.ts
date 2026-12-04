import { v2 as cloudinary } from 'cloudinary';

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret };
}

export function createUploadSignature(params: Record<string, string | number>) {
  const { apiSecret } = getCloudinaryConfig();
  return cloudinary.utils.api_sign_request(params, apiSecret);
}

export async function destroyImage(publicId: string) {
  getCloudinaryConfig();
  return cloudinary.uploader.destroy(publicId);
}
