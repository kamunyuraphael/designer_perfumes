import { Router } from 'express';
import { getPricing, getPricingSettings, updatePricing } from '../controllers/pricingController';
import { adminOnly, protect } from '../middlewares/auth';

const router = Router();

router.get('/', getPricing);
router.get('/settings', protect, adminOnly, getPricingSettings);
router.put('/', protect, adminOnly, updatePricing);

export default router;
