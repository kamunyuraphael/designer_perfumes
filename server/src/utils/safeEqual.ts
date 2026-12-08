import { timingSafeEqual } from 'node:crypto';

// Constant-time string comparison for secrets such as the setup key
export const safeEqual = (a: unknown, b: string): boolean => {
  if (typeof a !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
};
