import { Router } from 'express';
import { createComment, listComments } from '../controllers/commentController';
import {
  createPerfume,
  deletePerfume,
  getPerfume,
  listPerfumes,
  updatePerfume,
} from '../controllers/perfumeController';
import { adminOnly, protect } from '../middlewares/auth';
import { commentLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.get('/', listPerfumes);
router.get('/:id', getPerfume);
router.get('/:id/comments', listComments);
router.post('/:id/comments', protect, commentLimiter, createComment);
router.post('/', protect, adminOnly, createPerfume);
router.put('/:id', protect, adminOnly, updatePerfume);
router.delete('/:id', protect, adminOnly, deletePerfume);

export default router;
