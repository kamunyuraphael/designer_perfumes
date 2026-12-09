import { Schema, model, type HydratedDocument } from 'mongoose';
import { MAX_IMAGES } from '../utils/cloudinary';
import {
  FAMILIES,
  GENDERS,
  OCCASIONS,
  PERFUME_LINES,
  type Gender,
  type Occasion,
  type PerfumeLine,
  type PerfumeNotes,
  type ScentFamily,
} from '../constants/perfume';

export interface IPerfumeImage {
  publicId: string;
  url: string;
}

export interface IPerfume {
  code: string;
  spectraName: string;
  line: PerfumeLine;
  inspiredBy: string;
  gender: Gender;
  family: ScentFamily;
  occasion: Occasion[];
  notes: PerfumeNotes;
  description: string;
  // Photos hosted on Cloudinary. The first one is the cover. Empty means the shop shows the drawn bottle.
  images: IPerfumeImage[];
  inStock: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type PerfumeDocument = HydratedDocument<IPerfume>;

const notesSchema = new Schema<PerfumeNotes>(
  {
    top: { type: [String], default: [] },
    heart: { type: [String], default: [] },
    base: { type: [String], default: [] },
  },
  { _id: false },
);

const imageSchema = new Schema<IPerfumeImage>(
  {
    publicId: { type: String, required: true, trim: true, maxlength: 200 },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
      match: [/^https:\/\/res\.cloudinary\.com\//, 'Photos must be hosted on Cloudinary'],
    },
  },
  { _id: false },
);

const perfumeSchema = new Schema<IPerfume>(
  {
    code: {
      type: String,
      required: [true, 'Spectra code is required'],
      unique: true,
      trim: true,
      match: [/^\d{3}$/, 'Spectra code must be 3 digits, e.g. 057'],
    },
    spectraName: { type: String, required: [true, 'Name is required'], trim: true },
    line: { type: String, enum: [...PERFUME_LINES], required: true },
    inspiredBy: { type: String, required: [true, 'Designer inspiration is required'], trim: true },
    gender: { type: String, enum: [...GENDERS], required: true },
    family: { type: String, enum: [...FAMILIES], required: true },
    occasion: {
      type: [{ type: String, enum: [...OCCASIONS] }],
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: 'Pick at least one occasion',
      },
    },
    notes: { type: notesSchema, default: () => ({}) },
    description: { type: String, required: true, trim: true, maxlength: 400 },
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (value: unknown[]) => value.length <= MAX_IMAGES,
        message: `A perfume can have at most ${MAX_IMAGES} photos`,
      },
    },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// Indexes for the catalog filters (gender, family, availability, featured shelf)
perfumeSchema.index({ gender: 1, family: 1 });
perfumeSchema.index({ inStock: 1, featured: -1 });

export const Perfume = model<IPerfume>('Perfume', perfumeSchema);
