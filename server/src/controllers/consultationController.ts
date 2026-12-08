import type { RequestHandler } from 'express';
import { FAMILIES, GENDERS, OCCASIONS } from '../constants/perfume';
import { ConsultationInquiry } from '../models/ConsultationInquiry';
import { Perfume } from '../models/Perfume';
import { rankPerfumes } from '../utils/scentMatcher';
import { requireEnum } from '../utils/validators';

// Public: saves the quiz answers and returns the best matches
export const createConsultation: RequestHandler = async (req, res) => {
  const answers = {
    family: requireEnum(req.body?.family, FAMILIES, 'family'),
    gender: requireEnum(req.body?.gender, GENDERS, 'gender'),
    occasion: requireEnum(req.body?.occasion, OCCASIONS, 'occasion'),
  };

  const available = await Perfume.find({ inStock: true });
  const recommendations = rankPerfumes(available, answers);

  const inquiry = await ConsultationInquiry.create({
    answers,
    matchedPerfumes: recommendations.map((perfume) => perfume._id),
  });

  res.status(201).json({
    success: true,
    inquiryId: inquiry.id,
    answers,
    recommendations,
  });
};

// Admin: most recent inquiries
export const listConsultations: RequestHandler = async (_req, res) => {
  const inquiries = await ConsultationInquiry.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('matchedPerfumes', 'code spectraName inspiredBy');
  res.json({ success: true, count: inquiries.length, data: inquiries });
};

// Admin: what visitors ask for most, and which perfumes get recommended most
export const popularConsultations: RequestHandler = async (_req, res) => {
  const [total, byFamily, byOccasion, byGender, topPerfumes] = await Promise.all([
    ConsultationInquiry.countDocuments(),
    ConsultationInquiry.aggregate([
      { $group: { _id: '$answers.family', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ConsultationInquiry.aggregate([
      { $group: { _id: '$answers.occasion', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ConsultationInquiry.aggregate([
      { $group: { _id: '$answers.gender', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ConsultationInquiry.aggregate([
      { $unwind: '$matchedPerfumes' },
      { $group: { _id: '$matchedPerfumes', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'perfumes', localField: '_id', foreignField: '_id', as: 'perfume' } },
      { $unwind: '$perfume' },
      { $project: { _id: 0, count: 1, code: '$perfume.code', spectraName: '$perfume.spectraName' } },
    ]),
  ]);

  const rename = (rows: { _id: string; count: number }[]) =>
    rows.map(({ _id, count }) => ({ value: _id, count }));

  res.json({
    success: true,
    data: {
      total,
      byFamily: rename(byFamily),
      byOccasion: rename(byOccasion),
      byGender: rename(byGender),
      topRecommended: topPerfumes,
    },
  });
};
