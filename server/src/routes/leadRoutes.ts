import { Router } from 'express';
import { listLeads, updateLeadStatus } from '../controllers/chatController';
import { adminOnly, protect } from '../middlewares/auth';

const router = Router();

router.get('/', protect, adminOnly, listLeads);
router.patch('/:id', protect, adminOnly, updateLeadStatus);

export default router;
