import { Router } from 'express';
import { deleteComment, listAllComments } from '../controllers/commentController';
import { adminOnly, protect } from '../middlewares/auth';

const router = Router();

// Posting and reading live under /perfumes/:id/comments
router.get('/', protect, adminOnly, listAllComments);
router.delete('/:id', protect, deleteComment);

export default router;
