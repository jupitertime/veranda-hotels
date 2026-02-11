'use strict';
import { Router } from 'express';
import { addFavorite, listMyFavorites, removeFavorite } from '../controllers/favorite.controller';
import { verifyAccessToken } from '../middlewares/verifyTokens';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { requireAuth } = require('../middlewares/auth');

const router = Router();

// Note: api prefix is applied in api.router.ts as '/favorites'
router.get('/me', verifyAccessToken, listMyFavorites);
router.post('/:propertyId', verifyAccessToken, addFavorite);
router.delete('/:propertyId', verifyAccessToken, removeFavorite);

export default router;


