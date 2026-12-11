import bcrypt from 'bcryptjs';
import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { ChatLead } from '../models/ChatLead';
import { Comment } from '../models/Comment';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { safeEqual } from '../utils/safeEqual';
import { signToken } from '../utils/token';
import { cleanString, requirePassword } from '../utils/validators';

// Compared against when the email is unknown, so both failures take as long as a real check
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

// Public: lets the client decide whether to show the one-time "create your admin account" screen
export const setupStatus: RequestHandler = async (_req, res) => {
  // Customers may already exist, only an owner closes the setup
  const needsSetup = !(await User.exists({ role: 'owner' }));
  res.json({
    success: true,
    needsSetup,
    requiresSetupKey: needsSetup && Boolean(env.adminSetupKey),
  });
};

// Public, but only works while no account exists. Creates the owner.
export const setup: RequestHandler = async (req, res) => {
  const alreadyDone = new ApiError(403, 'Setup is already complete. Please log in.');

  if (await User.exists({ role: 'owner' })) throw alreadyDone;
  if (env.adminSetupKey && !safeEqual(req.body?.setupKey, env.adminSetupKey)) {
    throw new ApiError(403, 'Invalid setup key');
  }

  const name = cleanString(req.body?.name);
  const email = cleanString(req.body?.email).toLowerCase();
  if (!name || !email) throw new ApiError(400, 'Name and email are required');
  const password = requirePassword(req.body?.password);

  try {
    const user = await User.create({ name, email, password, role: 'owner', founder: true });
    res.status(201).json({ success: true, token: signToken(user.id), user });
  } catch (error) {
    // Two setups racing: the unique founder index lets only one of them through
    const dup = error as { code?: number; keyValue?: Record<string, unknown> };
    if (dup.code === 11000 && dup.keyValue && 'founder' in dup.keyValue) throw alreadyDone;
    throw error;
  }
};

// Public sign-up for customers. The role is always "customer", never taken from the body.
export const register: RequestHandler = async (req, res) => {
  const name = cleanString(req.body?.name);
  const email = cleanString(req.body?.email).toLowerCase();
  if (!name || !email) throw new ApiError(400, 'Name and email are required');
  const password = requirePassword(req.body?.password);
  const phone = cleanString(req.body?.phone) || undefined;

  const user = await User.create({ name, email, password, phone, role: 'customer' });
  res.status(201).json({ success: true, token: signToken(user.id), user });
};

export const login: RequestHandler = async (req, res) => {
  const email = cleanString(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email }).select('+password');
  // Same message and similar timing for unknown email and wrong password
  const valid = user ? await user.comparePassword(password) : await bcrypt.compare(password, DUMMY_HASH);
  if (!user || !valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ success: true, token: signToken(user.id), user });
};

export const me: RequestHandler = (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateMe: RequestHandler = async (req, res) => {
  const user = req.user!;
  const name = cleanString(req.body?.name);
  const email = cleanString(req.body?.email).toLowerCase();
  const hasPhone = req.body !== undefined && req.body !== null && 'phone' in req.body;
  if (!name && !email && !hasPhone) {
    throw new ApiError(400, 'Provide a name, email or phone to update');
  }

  if (name) user.name = name;
  if (email) user.email = email;
  // An empty phone clears it
  if (hasPhone) user.phone = cleanString(req.body.phone) || undefined;
  await user.save();
  res.json({ success: true, user });
};

export const changePassword: RequestHandler = async (req, res) => {
  const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const next = requirePassword(req.body?.newPassword, 'New password');

  const user = await User.findById(req.user!.id).select('+password');
  if (!user) throw new ApiError(401, 'This account no longer exists');

  // 400 rather than 401 so the client does not mistake it for an expired session
  if (!current || !(await user.comparePassword(current))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  if (current === next) {
    throw new ApiError(400, 'New password must be different from the current one');
  }

  user.password = next;
  await user.save();
  // Every older token is now invalid, so hand back a fresh one
  res.json({ success: true, token: signToken(user.id), user });
};

// Self-service account deletion (customers can remove their data). The owner cannot.
export const deleteMe: RequestHandler = async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await User.findById(req.user!.id).select('+password');
  if (!user) throw new ApiError(401, 'This account no longer exists');
  if (user.role === 'owner') throw new ApiError(400, 'The owner account cannot be deleted');
  if (!password || !(await user.comparePassword(password))) {
    throw new ApiError(400, 'Password is incorrect');
  }

  await ChatLead.deleteMany({ customer: user._id });
  await Comment.deleteMany({ author: user._id });
  await user.deleteOne();
  res.json({ success: true, message: 'Your account has been deleted' });
};
