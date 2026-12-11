import type { RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import { Comment, COMMENT_MAX, COMMENT_MIN, MAX_COMMENTS_PER_USER_PER_PERFUME } from '../models/Comment';
import { Perfume } from '../models/Perfume';
import { ApiError } from '../utils/ApiError';
import { cleanString, parsePagination } from '../utils/validators';
import { shortName } from '../utils/pricing';

const requireCode = (value: unknown): string => {
  const code = String(value);
  if (!/^\d{3}$/.test(code)) throw new ApiError(400, 'Invalid perfume number');
  return code;
};

// Public: what shoppers say about one scent, newest first
export const listComments: RequestHandler = async (req, res) => {
  const code = requireCode(req.params.id);
  const { limit, page, skip } = parsePagination(req.query);
  const [total, data] = await Promise.all([
    Comment.countDocuments({ perfumeCode: code }),
    Comment.find({ perfumeCode: code })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('author authorName text createdAt'),
  ]);
  res.json({ success: true, total, page, count: data.length, data });
};

// Logged-in accounts only
export const createComment: RequestHandler = async (req, res) => {
  const code = requireCode(req.params.id);
  const text = cleanString(req.body?.text).replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  if (text.length < COMMENT_MIN || text.length > COMMENT_MAX) {
    throw new ApiError(400, `Comments must be between ${COMMENT_MIN} and ${COMMENT_MAX} characters`);
  }
  if (!(await Perfume.exists({ code }))) throw new ApiError(404, 'Perfume not found');

  const already = await Comment.countDocuments({ perfumeCode: code, author: req.user!._id });
  if (already >= MAX_COMMENTS_PER_USER_PER_PERFUME) {
    throw new ApiError(
      409,
      `You have already left ${MAX_COMMENTS_PER_USER_PER_PERFUME} comments on this scent. Delete one to add another.`,
    );
  }

  const comment = await Comment.create({
    perfumeCode: code,
    author: req.user!._id,
    authorName: shortName(req.user!.name),
    text,
  });
  res.status(201).json({
    success: true,
    data: { _id: comment.id, author: comment.author, authorName: comment.authorName, text: comment.text, createdAt: comment.createdAt },
  });
};

// Authors remove their own comments, staff remove any
export const deleteComment: RequestHandler = async (req, res) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new ApiError(400, 'Invalid comment id');
  const comment = await Comment.findById(id);
  if (!comment) throw new ApiError(404, 'Comment not found');

  const isStaff = req.user!.role === 'owner' || req.user!.role === 'admin';
  if (!isStaff && !comment.author.equals(req.user!._id)) {
    throw new ApiError(403, 'You can only delete your own comments');
  }
  await comment.deleteOne();
  res.json({ success: true });
};

// Staff: newest comments across the shop, for moderation
export const listAllComments: RequestHandler = async (req, res) => {
  const { limit, page, skip } = parsePagination(req.query);
  const [total, data] = await Promise.all([
    Comment.countDocuments(),
    Comment.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('author', 'name email'),
  ]);
  res.json({ success: true, total, page, count: data.length, data });
};
