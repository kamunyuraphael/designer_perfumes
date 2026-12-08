import { Router } from 'express';
import { listCustomers } from '../controllers/customerController';
import { adminOnly, protect } from '../middlewares/auth';

const router = Router();

router.get('/', protect, adminOnly, listCustomers);

export default router;
