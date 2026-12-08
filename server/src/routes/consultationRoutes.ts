import { Router } from 'express';
import {
  createConsultation,
  listConsultations,
  popularConsultations,
} from '../controllers/consultationController';
import { adminOnly, protect } from '../middlewares/auth';
import { consultationLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.post('/', consultationLimiter, createConsultation);
router.get('/', protect, adminOnly, listConsultations);
router.get('/popular', protect, adminOnly, popularConsultations);

export default router;
