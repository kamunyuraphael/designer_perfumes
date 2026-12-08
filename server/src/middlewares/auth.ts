import type { RequestHandler } from 'express';
import { User, type UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { verifyToken } from '../utils/token';

// Requires a valid "Authorization: Bearer <token>" header and loads the account onto req.user
export const protect: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required');
  }

  const payload = verifyToken(header.slice('Bearer '.length));
  const user = await User.findById(payload.id);
  if (!user) {
    throw new ApiError(401, 'This account no longer exists');
  }

  // A password change signs out every token issued before it (compared in whole seconds)
  if (user.passwordChangedAt) {
    const changedAt = Math.floor(user.passwordChangedAt.getTime() / 1000);
    if ((payload.iat ?? 0) < changedAt) {
      throw new ApiError(401, 'Password was changed, please log in again');
    }
  }

  req.user = user;
  next();
};

const restrictTo =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to do this');
    }
    next();
  };

// Catalog and insights: owner and admins
export const adminOnly = restrictTo('owner', 'admin');
// Managing other accounts: owner only
export const ownerOnly = restrictTo('owner');
