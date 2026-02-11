
const { Router } = require('express');
const {
  addFavorite,
  listMyFavorites,
  removeFavorite,
} = require('../controllers/favorite.controller');
const { requireAuth } = require('../middlewares/auth');
const { verifyAccessToken } = require('../middlewares/verifyTokens');

const router = Router();

router.get('/me', verifyAccessToken, listMyFavorites);
router.post('/:propertyId', requireAuth, addFavorite);
router.delete('/:propertyId', requireAuth, removeFavorite);

module.exports = router;
