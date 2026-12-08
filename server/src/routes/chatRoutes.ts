import { Router } from 'express';
import { createWhatsAppLink } from '../controllers/chatController';
import { protect } from '../middlewares/auth';
import { chatLimiter } from '../middlewares/rateLimiters';

const router = Router();

// Any logged-in account (customer, admin or owner) can start a chat
router.post('/whatsapp', protect, chatLimiter, createWhatsAppLink);

export default router;
