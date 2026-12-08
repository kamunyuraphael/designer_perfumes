import { Router } from 'express';
import {
  createUser,
  deleteUser,
  listUsers,
  resetUserPassword,
} from '../controllers/userController';
import { ownerOnly, protect } from '../middlewares/auth';

const router = Router();

// Everything here is owner only
router.use(protect, ownerOnly);

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id/password', resetUserPassword);
router.delete('/:id', deleteUser);

export default router;
