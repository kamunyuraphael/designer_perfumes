import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export const COMMENT_MAX = 500;
export const COMMENT_MIN = 2;
// Stops one account from filling a scent's page
export const MAX_COMMENTS_PER_USER_PER_PERFUME = 3;

export interface IComment {
  // The perfume's 3 digit Spectra number, so a comment survives only as long as the perfume does
  perfumeCode: string;
  author: Types.ObjectId;
  // First name and last initial, saved at posting time so the public list never exposes full names
  authorName: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CommentDocument = HydratedDocument<IComment>;

const commentSchema = new Schema<IComment>(
  {
    perfumeCode: { type: String, required: true, match: /^\d{3}$/, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorName: { type: String, required: true, trim: true, maxlength: 60 },
    text: { type: String, required: true, trim: true, minlength: COMMENT_MIN, maxlength: COMMENT_MAX },
  },
  { timestamps: true, versionKey: false },
);

commentSchema.index({ perfumeCode: 1, createdAt: -1 });
commentSchema.index({ createdAt: -1 });

export const Comment = model<IComment>('Comment', commentSchema);
