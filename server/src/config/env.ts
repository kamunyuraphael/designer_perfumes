import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name} (see .env.example)`);
  }
  return value;
};

// Cloudinary: either CLOUDINARY_URL (cloudinary://<api_key>:<api_secret>@<cloud_name>) or the three separate values
const parseCloudinaryUrl = (raw: string | undefined) => {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'cloudinary:') return null;
    return {
      cloudName: url.hostname,
      apiKey: decodeURIComponent(url.username),
      apiSecret: decodeURIComponent(url.password),
    };
  } catch {
    return null;
  }
};
const fromUrl = parseCloudinaryUrl(process.env.CLOUDINARY_URL);

const nodeEnv = process.env.NODE_ENV ?? 'development';

const jwtSecret = required('JWT_SECRET');
if (nodeEnv === 'production' && (jwtSecret.length < 32 || /change_me/i.test(jwtSecret))) {
  throw new Error('JWT_SECRET must be a random string of at least 32 characters in production');
}
const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port <= 0) throw new Error('PORT must be a positive integer');

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port,
  mongoUri: required('MONGO_URI'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  // CLIENT_URL can hold several origins separated by commas
  clientOrigins: (process.env.CLIENT_URL ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  // Contact details. The WhatsApp number is only handed out to logged-in customers.
  whatsappNumber: (process.env.WHATSAPP_NUMBER ?? '').replace(/\D/g, ''),
  instagramHandle: (process.env.INSTAGRAM_HANDLE ?? '').trim().replace(/^@/, ''),
  // Number of reverse proxies in front of the API (1 on Render, Railway, Heroku...), 0 if none
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || fromUrl?.cloudName || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || fromUrl?.apiKey || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || fromUrl?.apiSecret || '').trim(),
    // Every upload lands in this folder, which keeps the media library tidy
    folder: (process.env.CLOUDINARY_FOLDER || 'spectraguide/perfumes').trim().replace(/^\/+|\/+$/g, ''),
  },
  // Optional: when set, the one-time first-run setup must send this key
  adminSetupKey: process.env.ADMIN_SETUP_KEY || '',
  // Optional: used by the seed script to create the first account
  adminName: process.env.ADMIN_NAME || 'Admin',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
};
