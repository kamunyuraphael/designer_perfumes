import { Router } from 'express';
import {
  changePassword,
  deleteMe,
  login,
  me,
  register,
  setup,
  setupStatus,
  updateMe,
} from '../controllers/authController';
import { protect } from '../middlewares/auth';
import { loginLimiter, registerLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.get('/setup-status', setupStatus);
router.post('/setup', loginLimiter, setup);
router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.get('/me', protect, me);
router.put('/me', protect, updateMe);
router.delete('/me', protect, loginLimiter, deleteMe);
router.put('/password', protect, loginLimiter, changePassword);

export default router;
