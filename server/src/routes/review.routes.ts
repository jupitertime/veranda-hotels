'use strict';
import { Router } from 'express';
import { createReview, deleteReview, listPropertyReviews, updateReview, listMyReviews } from '../controllers/review.controller';
import { verifyAccessToken } from '../middlewares/verifyTokens';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { optionalAuth, requireAuth } = require('../middlewares/auth');

const router = Router();

// Note: api prefix is applied in api.router.ts as '/reviews'
router.post('/', verifyAccessToken, async (req, res, next) => {
  console.log('\n=== REVIEW ROUTE HANDLER ===');
  console.log('About to call createReview');
  console.log('createReview function type:', typeof createReview);
  console.log('createReview function:', createReview);
  console.log('req.body:', req.body);
  console.log('res.locals.user:', res.locals?.user);
  
  try {
    if (typeof createReview !== 'function') {
      console.error('ERROR: createReview is not a function!');
      return res.status(500).json({
        statusCode: 500,
        message: 'Internal server error: createReview is not a function',
        data: null,
        error: null,
      });
    }
    
    console.log('Calling createReview now...');
    const result = await createReview(req, res, next);
    console.log('createReview returned:', result);
    return result;
  } catch (error) {
    console.error('ERROR in route handler:', error);
    console.error('Error stack:', error.stack);
    return res.status(500).json({
      statusCode: 500,
      message: 'Internal server error',
      data: null,
      error: error.message,
    });
  }
});
router.patch('/:id', verifyAccessToken, updateReview);
router.delete('/:id', verifyAccessToken, deleteReview);
router.get('/me', verifyAccessToken, listMyReviews);
// Temporary property reviews route
router.get('/properties/:propertyId/reviews', verifyAccessToken, listPropertyReviews);

export default router;


