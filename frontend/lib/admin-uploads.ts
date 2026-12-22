import { adminFetch } from './admin-api';

interface UploadSignature {
  timestamp: number;
  signature: string;
  folder: string;
  apiKey: string;
  cloudName: string;
}

export interface UploadedImage {
  url: string;
  publicId: string;
}

const MAX_SIZE_MB = 15;

// Uploads one photo straight from the device to Cloudinary (never through our server)
export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" isn't an image.`);
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" is over ${MAX_SIZE_MB}MB.`);
  }

  // 1. Ask our API for a one-time signature
  const { data: sig } = await adminFetch<UploadSignature>('/uploads/signature');

  // 2. Send the photo to Cloudinary with that signature
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', sig.apiKey);
  form.append('timestamp', String(sig.timestamp));
  form.append('signature', sig.signature);
  form.append('folder', sig.folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.error?.message ?? `Upload failed for "${file.name}".`);
  }

  return { url: json.secure_url, publicId: json.public_id };
}