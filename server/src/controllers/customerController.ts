import type { RequestHandler } from 'express';
import { User } from '../models/User';
import { parsePagination } from '../utils/validators';

// Admin: people who signed up to chat on WhatsApp
export const listCustomers: RequestHandler = async (req, res) => {
  const { limit, page, skip } = parsePagination(req.query);
  const filter = { role: 'customer' as const };
  const [total, data] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);
  res.json({ success: true, total, page, count: data.length, data });
};
