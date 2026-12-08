import { Router } from 'express';
import { getContact } from '../controllers/chatController';

const router = Router();

router.get('/', getContact);

export default router;
