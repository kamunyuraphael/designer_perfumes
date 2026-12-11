import type { RequestHandler } from 'express';
import { isValidObjectId, type QueryFilter } from 'mongoose';
import { FAMILIES, GENDERS, OCCASIONS, PERFUME_LINES } from '../constants/perfume';
import { Comment } from '../models/Comment';
import { Perfume, type IPerfume } from '../models/Perfume';
import { ApiError } from '../utils/ApiError';
import { destroyImage, isOwnImageUrl } from '../utils/cloudinary';
import { escapeRegex, parseBool, pickEnum } from '../utils/validators';

// Fields an admin may set. Anything else in the body is ignored.
const WRITABLE_FIELDS = [
  'code',
  'spectraName',
  'line',
  'inspiredBy',
  'gender',
  'family',
  'occasion',
  'notes',
  'description',
  'images',
  'inStock',
  'featured',
] as const;

const pickWritable = (body: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(WRITABLE_FIELDS.filter((key) => key in body).map((key) => [key, body[key]]));

// Photos must be a list of { publicId, url } that point at our own Cloudinary account
const checkImages = (changes: Record<string, unknown>): void => {
  if (!('images' in changes)) return;
  const images = changes.images;
  const valid =
    Array.isArray(images) &&
    images.every(
      (img) =>
        typeof img === 'object' &&
        img !== null &&
        typeof (img as { publicId?: unknown }).publicId === 'string' &&
        typeof (img as { url?: unknown }).url === 'string' &&
        isOwnImageUrl((img as { url: string }).url),
    );
  if (!valid) throw new ApiError(400, 'Photos must come from the admin photo uploader');
};

// :id may be a Mongo ObjectId or a 3 digit Spectra code (e.g. /api/perfumes/057)
const findByIdOrCode = async (idOrCode: string) => {
  if (/^\d{3}$/.test(idOrCode)) return Perfume.findOne({ code: idOrCode });
  if (isValidObjectId(idOrCode)) return Perfume.findById(idOrCode);
  throw new ApiError(400, 'Invalid perfume id or code');
};

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

export const listPerfumes: RequestHandler = async (req, res) => {
  const q = req.query;
  const filter: QueryFilter<IPerfume> = {};

  const gender = pickEnum(q.gender, GENDERS, 'gender');
  if (gender) {
    // includeUnisex=true shows e.g. Men + Unisex together
    filter.gender = parseBool(q.includeUnisex) && gender !== 'Unisex' ? { $in: [gender, 'Unisex'] } : gender;
  }

  const family = pickEnum(q.family, FAMILIES, 'family');
  if (family) filter.family = family;

  const occasion = pickEnum(q.occasion, OCCASIONS, 'occasion');
  if (occasion) filter.occasion = occasion;

  const line = pickEnum(q.line, PERFUME_LINES, 'line');
  if (line) filter.line = line;

  const inStock = parseBool(q.inStock);
  if (inStock !== undefined) filter.inStock = inStock;

  const featured = parseBool(q.featured);
  if (featured !== undefined) filter.featured = featured;

  // Partial, case-insensitive match on code, name, designer inspiration and notes
  const search = asString(q.search)?.slice(0, 60);
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { code: pattern },
      { spectraName: pattern },
      { inspiredBy: pattern },
      { 'notes.top': pattern },
      { 'notes.heart': pattern },
      { 'notes.base': pattern },
    ];
  }

  // Featured first, then by code, so the catalog order is stable
  const perfumes = await Perfume.find(filter).sort({ featured: -1, code: 1 });
  res.json({ success: true, count: perfumes.length, data: perfumes });
};

export const getPerfume: RequestHandler = async (req, res) => {
  const perfume = await findByIdOrCode(String(req.params.id));
  if (!perfume) throw new ApiError(404, 'Perfume not found');
  res.json({ success: true, data: perfume });
};

export const createPerfume: RequestHandler = async (req, res) => {
  const changes = pickWritable(req.body ?? {});
  checkImages(changes);
  const perfume = await Perfume.create(changes);
  res.status(201).json({ success: true, data: perfume });
};

export const deletePerfume: RequestHandler = async (req, res) => {
  const perfume = await findByIdOrCode(String(req.params.id));
  if (!perfume) throw new ApiError(404, 'Perfume not found');

  const photoIds = perfume.images.map((img) => img.publicId);
  await perfume.deleteOne();
  await Comment.deleteMany({ perfumeCode: perfume.code });
  photoIds.forEach((id) => void destroyImage(id));
  res.json({ success: true, message: `Removed ${perfume.spectraName} (${perfume.code})` });
};

export const updatePerfume: RequestHandler = async (req, res) => {
  const perfume = await findByIdOrCode(String(req.params.id));
  if (!perfume) throw new ApiError(404, 'Perfume not found');

  const changes = pickWritable(req.body ?? {});
  checkImages(changes);
  const photosBefore = perfume.images.map((img) => img.publicId);
  // Merge note tiers: sending only { notes: { top: [...] } } must not wipe heart and base
  if (changes.notes && typeof changes.notes === 'object' && !Array.isArray(changes.notes)) {
    const { top, heart, base } = perfume.notes;
    changes.notes = { top, heart, base, ...changes.notes };
  }
  perfume.set(changes);
  await perfume.save();
  // Photos that were taken off this perfume are deleted from Cloudinary too, so storage does not fill up
  const photosAfter = new Set(perfume.images.map((img) => img.publicId));
  photosBefore.filter((id) => !photosAfter.has(id)).forEach((id) => void destroyImage(id));
  res.json({ success: true, data: perfume });
};
