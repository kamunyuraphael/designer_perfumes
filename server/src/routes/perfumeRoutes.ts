import { Router } from 'express';
import {
  createPerfume,
  deletePerfume,
  getPerfume,
  listPerfumes,
  updatePerfume,
} from '../controllers/perfumeController';
import { adminOnly, protect } from '../middlewares/auth';

const router = Router();

router.get('/', listPerfumes);
router.get('/:id', getPerfume);
router.post('/', protect, adminOnly, createPerfume);
router.put('/:id', protect, adminOnly, updatePerfume);
router.delete('/:id', protect, adminOnly, deletePerfume);

export default router;
