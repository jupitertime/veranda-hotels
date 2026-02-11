'use strict';
const db = require('../db/models');

async function listMyFavorites(_req, res) {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) return res.status(401).json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    const favorites = await db.Favorite.findAll({
      where: { user_id: userId },
      include: [
        {
          model: db.Property,
          as: 'property',
          attributes: ['id', 'title', 'main_photo', 'average_rating', 'price_per_night', 'reviews_count']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    return res.status(200).json({ statusCode: 200, message: 'OK', data: favorites, error: null });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('favorites/me error:', error);
    return res.status(500).json({ statusCode: 500, message: 'Failed to load favorites', data: null, error: String(error) });
  }
}

async function addFavorite(req, res) {
  try {
    const userId = res.locals?.user?.id;
    const { propertyId } = req.params || {};
    if (!userId) return res.status(401).json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    if (!propertyId) return res.status(400).json({ statusCode: 400, message: 'Property id is required', data: null, error: null });
    const property = await db.Property.findByPk(propertyId);
    if (!property) return res.status(404).json({ statusCode: 404, message: 'Property not found', data: null, error: null });
    const [fav, created] = await db.Favorite.findOrCreate({
      where: { user_id: userId, property_id: propertyId },
      defaults: { user_id: userId, property_id: propertyId }
    });
    if (!created) return res.status(200).json({ statusCode: 200, message: 'Already in favorites', data: fav, error: null });
    return res.status(201).json({ statusCode: 201, message: 'Added to favorites', data: fav, error: null });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: 'Failed to add favorite', data: null, error });
  }
}

async function removeFavorite(req, res) {
  try {
    const userId = res.locals?.user?.id;
    const { propertyId } = req.params || {};
    if (!userId) return res.status(401).json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    if (!propertyId) return res.status(400).json({ statusCode: 400, message: 'Property id is required', data: null, error: null });
    const deleted = await db.Favorite.destroy({ where: { user_id: userId, property_id: propertyId } });
    if (!deleted) return res.status(404).json({ statusCode: 404, message: 'Favorite not found', data: null, error: null });
    return res.status(200).json({ statusCode: 200, message: 'Removed from favorites', data: null, error: null });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: 'Failed to remove favorite', data: null, error });
  }
}

module.exports = {
  listMyFavorites,
  addFavorite,
  removeFavorite
};


