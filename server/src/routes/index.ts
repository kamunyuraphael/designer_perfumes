import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes';
import chatRoutes from './chatRoutes';
import commentRoutes from './commentRoutes';
import consultationRoutes from './consultationRoutes';
import contactRoutes from './contactRoutes';
import customerRoutes from './customerRoutes';
import leadRoutes from './leadRoutes';
import perfumeRoutes from './perfumeRoutes';
import pricingRoutes from './pricingRoutes';
import uploadRoutes from './uploadRoutes';
import userRoutes from './userRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/perfumes', perfumeRoutes);
router.use('/consultations', consultationRoutes);
router.use('/users', userRoutes);
router.use('/contact', contactRoutes);
router.use('/chat', chatRoutes);
router.use('/leads', leadRoutes);
router.use('/customers', customerRoutes);
router.use('/uploads', uploadRoutes);
router.use('/pricing', pricingRoutes);
router.use('/comments', commentRoutes);

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'spectraguide-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
