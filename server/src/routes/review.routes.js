const { Router } = require('express');
const {
  createReview,
  deleteReview,
  listPropertyReviews,
  updateReview,
  listMyReviews,
} = require('../controllers/review.controller');
const { optionalAuth, requireAuth } = require('../middlewares/auth');

const router = Router();

router.post('/', requireAuth, createReview);
router.patch('/:id', requireAuth, updateReview);
router.delete('/:id', requireAuth, deleteReview);
router.get('/me', requireAuth, listMyReviews);

// Роут для получения reviews конкретного property
// Должен быть подключен через properties router, но пока оставляем здесь
router.get('/properties/:propertyId/reviews', optionalAuth, listPropertyReviews);

module.exports = router;
