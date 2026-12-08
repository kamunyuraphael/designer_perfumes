import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import {
  FAMILIES,
  GENDERS,
  OCCASIONS,
  type Gender,
  type Occasion,
  type ScentFamily,
} from '../constants/perfume';

export interface IConsultationInquiry {
  answers: {
    family: ScentFamily;
    gender: Gender;
    occasion: Occasion;
  };
  matchedPerfumes: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export type ConsultationInquiryDocument = HydratedDocument<IConsultationInquiry>;

// Anonymous by design: no name, phone or email is stored.
// The visitor continues the conversation on WhatsApp or Instagram.
const consultationInquirySchema = new Schema<IConsultationInquiry>(
  {
    answers: {
      family: { type: String, enum: [...FAMILIES], required: true },
      gender: { type: String, enum: [...GENDERS], required: true },
      occasion: { type: String, enum: [...OCCASIONS], required: true },
    },
    matchedPerfumes: [{ type: Schema.Types.ObjectId, ref: 'Perfume' }],
  },
  { timestamps: true, versionKey: false },
);

// Supports the admin "popular requests" view
consultationInquirySchema.index({ 'answers.family': 1, 'answers.gender': 1 });
consultationInquirySchema.index({ createdAt: -1 });

export const ConsultationInquiry = model<IConsultationInquiry>(
  'ConsultationInquiry',
  consultationInquirySchema,
);
