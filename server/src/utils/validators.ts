import { ApiError } from './ApiError';

// Returns the value if it is one of the allowed options, undefined if absent, throws otherwise
export const pickEnum = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T | undefined => {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new ApiError(400, `Invalid ${field}. Allowed values: ${allowed.join(', ')}`);
  }
  return value as T;
};

export const requireEnum = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T => {
  const picked = pickEnum(value, allowed, field);
  if (picked === undefined) {
    throw new ApiError(400, `${field} is required. Allowed values: ${allowed.join(', ')}`);
  }
  return picked;
};

export const parseBool = (value: unknown): boolean | undefined => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// bcrypt only uses the first 72 bytes, so longer passwords are rejected instead of silently cut
export const requirePassword = (value: unknown, field = 'Password'): string => {
  if (typeof value !== 'string' || value.length < 8) {
    throw new ApiError(400, `${field} must be at least 8 characters`);
  }
  if (Buffer.byteLength(value) > 72) {
    throw new ApiError(400, `${field} must be at most 72 bytes`);
  }
  return value;
};

export const cleanString = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

export const parsePagination = (query: Record<string, unknown>, defaultLimit = 50) => {
  const limit = Math.min(Math.max(parseInt(String(query.limit ?? defaultLimit), 10) || defaultLimit, 1), 100);
  const page = Math.max(parseInt(String(query.page ?? 1), 10) || 1, 1);
  return { limit, page, skip: (page - 1) * limit };
};
