import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import { ALLOWED_FORMATS, isCloudinaryConfigured, signParams } from '../utils/cloudinary';

// Admin: returns a short-lived signature so the browser can upload a photo straight to Cloudinary.
// The API secret never leaves the server, and the signature only works for this folder and these formats.
export const signUpload: RequestHandler = (_req, res) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, 'Photo uploads are not set up yet. Add the Cloudinary keys to the server settings.');
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { allowed_formats: ALLOWED_FORMATS, folder: env.cloudinary.folder, timestamp };
  res.json({
    success: true,
    cloudName: env.cloudinary.cloudName,
    apiKey: env.cloudinary.apiKey,
    folder: params.folder,
    allowedFormats: params.allowed_formats,
    timestamp,
    signature: signParams(params, env.cloudinary.apiSecret),
  });
};
