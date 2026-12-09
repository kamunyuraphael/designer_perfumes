import { Router } from 'express';
import { signUpload } from '../controllers/uploadController';
import { adminOnly, protect } from '../middlewares/auth';
import { uploadLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.post('/sign', protect, adminOnly, uploadLimiter, signUpload);

export default router;
