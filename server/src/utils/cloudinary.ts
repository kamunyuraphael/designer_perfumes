import { createHash } from 'node:crypto';
import { env } from '../config/env';

export const MAX_IMAGES = 4;
// Phone photos are usually jpg or heic. Cloudinary converts for delivery, so any of these is fine.
export const ALLOWED_FORMATS = 'jpg,jpeg,png,webp,heic,heif';

export const isCloudinaryConfigured = (): boolean =>
  Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);

// Cloudinary signature: parameters sorted by name, joined as name=value pairs with "&",
// the API secret appended, then SHA-1. See https://cloudinary.com/documentation/authentication_signatures
export const signParams = (params: Record<string, string | number>, secret: string): string => {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(toSign + secret).digest('hex');
};

// True when the URL is a delivery URL on OUR Cloudinary account (admins cannot point photos at other sites)
export const isOwnImageUrl = (url: string): boolean =>
  url.startsWith(`https://res.cloudinary.com/${env.cloudinary.cloudName}/`);

// Removes a photo from Cloudinary. Best effort: a failure only leaves an unused file behind, so it is
// logged and never blocks the catalog change that triggered it.
export const destroyImage = async (publicId: string): Promise<void> => {
  if (!isCloudinaryConfigured()) return;
  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signParams({ public_id: publicId, timestamp }, env.cloudinary.apiSecret);
    const body = new URLSearchParams({
      public_id: publicId,
      timestamp: String(timestamp),
      api_key: env.cloudinary.apiKey,
      signature,
      invalidate: 'true',
    });
    const res = await fetch(`https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/image/destroy`, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.warn(`Cloudinary destroy failed for ${publicId}: HTTP ${res.status}`);
  } catch (error) {
    console.warn(`Cloudinary destroy failed for ${publicId}:`, error instanceof Error ? error.message : error);
  }
};
