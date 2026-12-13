import { createHash, randomUUID } from 'crypto';

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) throw new Error('Cloudinary is not configured.');
  return { cloudName, apiKey, apiSecret };
}

export async function uploadImageToCloudinary(buffer, { folder = 'zentrix/uploads', filename = 'image.webp', publicId: requestedPublicId = '' } = {}) {
  const { cloudName, apiKey, apiSecret } = config();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = requestedPublicId || `${Date.now()}-${randomUUID()}`;
  const signed = { folder, public_id: publicId, timestamp };
  const signatureBase = Object.entries(signed).sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => `${key}=${value}`).join('&');
  const signature = createHash('sha1').update(signatureBase + apiSecret).digest('hex');
  const body = new FormData();
  body.append('file', new Blob([buffer], { type: 'image/webp' }), filename.replace(/\.[^.]+$/, '') + '.webp');
  body.append('api_key', apiKey);
  body.append('timestamp', String(timestamp));
  body.append('folder', folder);
  body.append('public_id', publicId);
  body.append('signature', signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, { method: 'POST', body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) throw new Error(result.error?.message || 'Cloudinary upload failed.');
  return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height, bytes: result.bytes };
}
