import type { RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import { ChatLead } from '../models/ChatLead';
import { Comment } from '../models/Comment';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { cleanString, requirePassword } from '../utils/validators';

const findTarget = async (rawId: string) => {
  if (!isValidObjectId(rawId)) throw new ApiError(400, 'Invalid user id');
  const user = await User.findById(rawId);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

// Staff accounts only. Customers are listed at GET /api/customers.
export const listUsers: RequestHandler = async (_req, res) => {
  const users = await User.find({ role: { $in: ['owner', 'admin'] } }).sort({ createdAt: 1 });
  res.json({ success: true, count: users.length, data: users });
};

// The owner creates catalog admins. Role is always "admin", never taken from the body.
export const createUser: RequestHandler = async (req, res) => {
  const name = cleanString(req.body?.name);
  const email = cleanString(req.body?.email).toLowerCase();
  if (!name || !email) throw new ApiError(400, 'Name and email are required');
  const password = requirePassword(req.body?.password);

  const user = await User.create({ name, email, password, role: 'admin' });
  res.status(201).json({ success: true, data: user });
};

// Forgot-password flow for admins and customers: the owner sets a new one for them
export const resetUserPassword: RequestHandler = async (req, res) => {
  const target = await findTarget(String(req.params.id));
  if (target.role === 'owner') {
    throw new ApiError(400, 'Change the owner password from your account settings');
  }

  target.password = requirePassword(req.body?.newPassword, 'New password');
  await target.save();
  res.json({ success: true, message: `Password reset for ${target.email}` });
};

export const deleteUser: RequestHandler = async (req, res) => {
  const target = await findTarget(String(req.params.id));
  if (target.role === 'owner') {
    throw new ApiError(400, 'The owner account cannot be deleted');
  }

  await ChatLead.deleteMany({ customer: target._id });
  await Comment.deleteMany({ author: target._id });
  await target.deleteOne();
  res.json({ success: true, message: `Removed ${target.email}` });
};
