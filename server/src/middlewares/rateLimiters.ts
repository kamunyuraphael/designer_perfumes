import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { env } from '../config/env';

const make = (max: number, message: string, windowMinutes = 15, keyGenerator?: (req: Request) => string) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.nodeEnv === 'test',
    message: { success: false, message },
    ...(keyGenerator ? { keyGenerator } : {}),
  });

const ipKey = (req: Request) => ipKeyGenerator(req.ip ?? '');

// Counted per IP and per email, so one person guessing a password is blocked
// without blocking everyone else on the same mobile network.
export const loginLimiter = make(
  10,
  'Too many attempts, try again in 15 minutes',
  15,
  (req) => `${ipKey(req)}:${String(req.body?.email ?? '').trim().toLowerCase()}`,
);
export const apiLimiter = make(600, 'Too many requests, please slow down', 15);
export const uploadLimiter = make(60, 'Too many upload requests, please try again shortly');
export const registerLimiter = make(30, 'Too many sign-ups from this network, try again later', 60);
export const chatLimiter = make(30, 'Too many chat requests, please try again shortly');
export const commentLimiter = make(20, 'You are commenting too fast, please try again in a few minutes');
export const consultationLimiter = make(40, 'Too many requests, please try again shortly');
