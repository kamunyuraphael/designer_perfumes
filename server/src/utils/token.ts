import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface TokenPayload {
  id: string;
  iat?: number;
}

export const signToken = (userId: string): string =>
  jwt.sign({ id: userId }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });

export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }) as TokenPayload;
