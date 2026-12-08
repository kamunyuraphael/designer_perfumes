import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export const LEAD_STATUSES = ['new', 'contacted', 'closed'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface IChatLead {
  customer: Types.ObjectId;
  perfumes: Types.ObjectId[];
  consultation?: Types.ObjectId;
  note?: string;
  // Follow-up tracking for the reseller: new -> contacted -> closed
  status: LeadStatus;
  // The exact text pre-filled in the customer's WhatsApp chat
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ChatLeadDocument = HydratedDocument<IChatLead>;

// One row each time a logged-in customer is sent to WhatsApp, so the reseller knows who to expect
const chatLeadSchema = new Schema<IChatLead>(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    perfumes: [{ type: Schema.Types.ObjectId, ref: 'Perfume' }],
    consultation: { type: Schema.Types.ObjectId, ref: 'ConsultationInquiry' },
    note: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: [...LEAD_STATUSES], default: 'new' },
    message: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

chatLeadSchema.index({ createdAt: -1 });
chatLeadSchema.index({ status: 1, createdAt: -1 });

export const ChatLead = model<IChatLead>('ChatLead', chatLeadSchema);
