import type { RequestHandler } from 'express';
import { isValidObjectId, type QueryFilter } from 'mongoose';
import { env } from '../config/env';
import { ChatLead, LEAD_STATUSES, type IChatLead } from '../models/ChatLead';
import { ConsultationInquiry } from '../models/ConsultationInquiry';
import { Perfume } from '../models/Perfume';
import { ApiError } from '../utils/ApiError';
import { cleanString, parsePagination, pickEnum, requireEnum } from '../utils/validators';
import { buildWhatsAppMessage } from '../utils/whatsappMessage';

const MAX_PERFUMES = 10;

// Public: where to find the reseller. The WhatsApp number itself is NOT included here.
export const getContact: RequestHandler = (_req, res) => {
  res.json({
    success: true,
    instagram: env.instagramHandle
      ? { handle: env.instagramHandle, url: `https://instagram.com/${env.instagramHandle}` }
      : null,
    whatsapp: { available: Boolean(env.whatsappNumber), requiresLogin: true },
  });
};

const parseCodes = (raw: unknown): string[] => {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.some((c) => typeof c !== 'string' || !/^\d{3}$/.test(c))) {
    throw new ApiError(400, 'perfumeCodes must be a list of 3 digit Spectra codes');
  }
  const unique = [...new Set(raw as string[])];
  if (unique.length > MAX_PERFUMES) {
    throw new ApiError(400, `You can share at most ${MAX_PERFUMES} perfumes at once`);
  }
  return unique;
};

// Logged-in customers only: records the lead and returns the pre-filled WhatsApp link
export const createWhatsAppLink: RequestHandler = async (req, res) => {
  if (!env.whatsappNumber) {
    throw new ApiError(503, 'WhatsApp contact is not set up yet, please use Instagram for now');
  }

  const codes = parseCodes(req.body?.perfumeCodes);
  const note = cleanString(req.body?.note).slice(0, 300) || undefined;

  const found = codes.length ? await Perfume.find({ code: { $in: codes } }) : [];
  if (found.length !== codes.length) {
    throw new ApiError(400, 'One or more perfumes were not found');
  }
  const perfumes = codes.map((code) => found.find((p) => p.code === code)!);

  let consultation;
  const consultationId = req.body?.consultationId;
  if (consultationId !== undefined) {
    if (typeof consultationId !== 'string' || !isValidObjectId(consultationId)) {
      throw new ApiError(400, 'Invalid consultationId');
    }
    consultation = await ConsultationInquiry.findById(consultationId);
    if (!consultation) throw new ApiError(400, 'Consultation not found');
  }

  const message = buildWhatsAppMessage({
    name: req.user!.name,
    perfumes,
    answers: consultation?.answers,
    note,
  });

  const lead = await ChatLead.create({
    customer: req.user!._id,
    perfumes: perfumes.map((p) => p._id),
    consultation: consultation?._id,
    note,
    message,
  });

  res.status(201).json({
    success: true,
    inquiryId: lead.id,
    url: `https://wa.me/${env.whatsappNumber}?text=${encodeURIComponent(message)}`,
  });
};

// Admin: who started a WhatsApp chat, with what
export const listLeads: RequestHandler = async (req, res) => {
  const { limit, page, skip } = parsePagination(req.query);
  const status = pickEnum(req.query.status, LEAD_STATUSES, 'status');
  // Leads saved before status existed have no value, so they count as "new"
  const filter: QueryFilter<IChatLead> =
    status === 'new' ? { $or: [{ status: 'new' }, { status: { $exists: false } }] } : status ? { status } : {};
  const [total, data] = await Promise.all([
    ChatLead.countDocuments(filter),
    ChatLead.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('customer', 'name email phone')
      .populate('perfumes', 'code spectraName inspiredBy'),
  ]);
  res.json({ success: true, total, page, count: data.length, data });
};

// Admin: mark a lead as new, contacted or closed
export const updateLeadStatus: RequestHandler = async (req, res) => {
  const id = String(req.params.id);
  if (!isValidObjectId(id)) throw new ApiError(400, 'Invalid lead id');
  const status = requireEnum(req.body?.status, LEAD_STATUSES, 'status');

  const lead = await ChatLead.findByIdAndUpdate(id, { status }, { new: true, runValidators: true })
    .populate('customer', 'name email phone')
    .populate('perfumes', 'code spectraName inspiredBy');
  if (!lead) throw new ApiError(404, 'Lead not found');
  res.json({ success: true, data: lead });
};
