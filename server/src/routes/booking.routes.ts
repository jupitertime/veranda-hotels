import { Router } from 'express';
const { requireAuth } = require('../middlewares/auth');
import {
  createBooking,
  getBookingById,
  getUserBookings,
  getPropertyBookings,
  updateBooking,
  deleteBooking,
  confirmBooking
} from '../controllers/booking.controller';
import { verifyAccessToken } from '../middlewares/verifyTokens';

const router = Router();

router.post('/', verifyAccessToken, createBooking);

router.get('/', verifyAccessToken, getUserBookings);

router.get('/:id', verifyAccessToken, getBookingById);

router.put('/:id', verifyAccessToken, updateBooking);

router.delete('/:id', verifyAccessToken, deleteBooking);

router.post('/:id/confirm', verifyAccessToken, confirmBooking);

// Роут для получения бронирований конкретного property
// Должен быть подключен через properties router, но пока оставляем здесь
router.get('/properties/:propertyId/bookings', requireAuth, getPropertyBookings);

export default router;

