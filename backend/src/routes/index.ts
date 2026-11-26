import { Router } from 'express';
import { getHealth } from '../controllers/healthController';
import { getClinics, getClinicById } from '../controllers/clinicController';
import { postBooking } from '../controllers/bookingController';
import { postChat } from '../controllers/aiController';
import rateLimit from 'express-rate-limit';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60000,
  max: 20,
  message: { success: false, error: 'Too many AI requests, please slow down.' },
});

const bookingLimiter = rateLimit({
  windowMs: 60000,
  max: 10,
  message: { success: false, error: 'Too many booking requests, please slow down.' },
});

router.get('/health', getHealth);
router.get('/clinics', getClinics);
router.get('/clinics/:clinicId', getClinicById);
router.post('/bookings', bookingLimiter, postBooking);
router.post('/ai/chat', aiLimiter, postChat);

export default router;
