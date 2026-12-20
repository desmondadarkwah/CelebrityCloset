import { cloudinary } from '../../config/cloudinary';

const PRODUCT_FOLDER = 'celebrity-closet/products';

// Gives the admin's browser permission to upload ONE photo to OUR folder
export function createUploadSignature() {
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: PRODUCT_FOLDER },
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    timestamp,
    signature,
    folder: PRODUCT_FOLDER,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  };
}

// Remove images from Cloudinary (used when the owner deletes product photos)
export async function deleteImages(publicIds: string[]) {
  await Promise.allSettled(publicIds.map((id) => cloudinary.uploader.destroy(id)));
}